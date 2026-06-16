import { useCallback, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/useQuestions";
import { analyzeQuestion } from "@/lib/llm";
import type { AddQuestionRequest, AnalyzeResult, ErrorReason } from "@/types";

type AnalyzeState = "idle" | "analyzing" | "done" | "error";

interface UseAddQuestionReturn {
	// Form state
	content: string;
	setContent: (v: string) => void;
	userAnswer: string;
	setUserAnswer: (v: string) => void;
	selectedSubject: "中学数学" | "中学英语";
	setSelectedSubject: (v: "中学数学" | "中学英语") => void;

	// Analysis state
	analyzeState: AnalyzeState;
	analyzeResult: AnalyzeResult | null;
	analyzeError: string | null;

	// Editable fields (user can modify AI result before saving)
	editedTags: AnalyzeResult["tags"];
	editedErrorType: ErrorReason;
	setEditedTags: (tags: AnalyzeResult["tags"]) => void;
	setEditedErrorType: (t: ErrorReason) => void;

	// Actions
	runAnalyze: () => Promise<void>;
	confirmAndSave: () => Promise<void>;
	reset: () => void;

	// Save mutation state
	isSaving: boolean;
	saveError: string | null;
}

export function useAddQuestion(): UseAddQuestionReturn {
	const [content, setContent] = useState("");
	const [userAnswer, setUserAnswer] = useState("");
	const [selectedSubject, setSelectedSubject] = useState<
		"中学数学" | "中学英语"
	>("中学数学");

	const [analyzeState, setAnalyzeState] = useState<AnalyzeState>("idle");
	const [analyzeResult, setAnalyzeResult] = useState<AnalyzeResult | null>(
		null,
	);
	const [analyzeError, setAnalyzeError] = useState<string | null>(null);

	// 用户可编辑的部分
	const [editedTags, setEditedTags] = useState<AnalyzeResult["tags"]>([]);
	const [editedErrorType, setEditedErrorType] =
		useState<ErrorReason>("CONCEPT");

	const abortRef = useRef<AbortController | null>(null);
	const queryClient = useQueryClient();

	// 保存 mutation
	const {
		mutateAsync: saveQuestion,
		reset: resetSave,
		isPending: isSaving,
		error: saveMutationError,
	} = useMutation({
		mutationFn: async (payload: AddQuestionRequest) => {
			const res = await fetch("/api/questions", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			if (!res.ok) {
				const text = await res.text().catch(() => "");
				throw new Error(`保存失败: ${res.status} ${text}`);
			}
			return res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.today });
			queryClient.invalidateQueries({ queryKey: ["questions", "demo"] });
		},
	});

	const runAnalyze = useCallback(async () => {
		if (!content.trim()) return;
		setAnalyzeState("analyzing");
		setAnalyzeError(null);
		abortRef.current = new AbortController();

		try {
			const result = await analyzeQuestion(content, {
				signal: abortRef.current.signal,
				subjectHint: selectedSubject,
			});
			setAnalyzeResult(result);
			setEditedTags(result.tags);
			setEditedErrorType(result.errorType);
			setSelectedSubject(result.subject);
			setAnalyzeState("done");
		} catch (err) {
			if ((err as Error).name === "AbortError") {
				setAnalyzeState("idle");
				return;
			}
			const msg = err instanceof Error ? err.message : "分析失败，请重试";
			setAnalyzeError(msg);
			setAnalyzeState("error");
		}
	}, [content, selectedSubject]);

	const confirmAndSave = useCallback(async () => {
		if (!analyzeResult) return;
		await saveQuestion({
			content: content.trim(),
			userAnswer: userAnswer.trim(),
			analyzeResult: {
				subject: selectedSubject,
				errorType: editedErrorType,
				tags: editedTags,
				aiAnalysis: analyzeResult.aiAnalysis,
			},
		});
	}, [
		analyzeResult,
		content,
		userAnswer,
		selectedSubject,
		editedErrorType,
		editedTags,
		saveQuestion,
	]);

	const reset = useCallback(() => {
		abortRef.current?.abort();
		setContent("");
		setUserAnswer("");
		setSelectedSubject("中学数学");
		setAnalyzeState("idle");
		setAnalyzeResult(null);
		setAnalyzeError(null);
		setEditedTags([]);
		setEditedErrorType("CONCEPT");
		resetSave();
	}, [resetSave]);

	return {
		content,
		setContent,
		userAnswer,
		setUserAnswer,
		selectedSubject,
		setSelectedSubject,
		analyzeState,
		analyzeResult,
		analyzeError,
		editedTags,
		editedErrorType,
		setEditedTags,
		setEditedErrorType,
		runAnalyze,
		confirmAndSave,
		reset,
		isSaving: isSaving,
		saveError: saveMutationError?.message ?? null,
	};
}
