import { useState } from "react";
import { useSubmitReview } from "@/hooks/useQuestions";
import { useUiStore } from "@/store/useUiStore";
import type { Question } from "@/types";

interface RedoPanelProps {
	question: Question;
	onReviewed: () => void;
}

export function RedoPanel({ question, onReviewed }: RedoPanelProps) {
	const [mode, setMode] = useState<"hidden" | "answering" | "revealed">(
		"hidden",
	);
	const [userInput, setUserInput] = useState("");
	const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
	const submitReview = useSubmitReview();
	const showXp = useUiStore((s) => s.showXp);

	const handleSubmit = async () => {
		const normalized = userInput.trim().toLowerCase();
		const expected = question.answer.trim().toLowerCase();
		const isCorrect =
			normalized === expected ||
			normalized.replace(/\s/g, "") === expected.replace(/\s/g, "");

		setFeedback(isCorrect ? "correct" : "wrong");
		setMode("revealed");

		const result = await submitReview.mutateAsync({
			id: question.id,
			actionType: "REDO",
			isCorrect,
		});

		if (result.xpEarned && result.xpEarned > 0) {
			showXp(result.xpEarned);
		}

		onReviewed();
	};

	return (
		<section className="rounded-xl border border-slate-200 bg-white p-5">
			<h3 className="font-semibold text-slate-900">尝试重做</h3>
			<p className="mt-1 text-sm text-slate-500">
				答案与 AI 解析已遮挡，请先独立思考再提交。
			</p>

			{mode === "hidden" && (
				<button
					type="button"
					onClick={() => setMode("answering")}
					className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
				>
					开始重做
				</button>
			)}

			{mode === "answering" && (
				<div className="mt-4 space-y-3">
					<textarea
						value={userInput}
						onChange={(e) => setUserInput(e.target.value)}
						placeholder="在此输入你的答案..."
						rows={3}
						className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
					/>
					<button
						type="button"
						onClick={handleSubmit}
						disabled={!userInput.trim() || submitReview.isPending}
						className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
					>
						{submitReview.isPending ? "提交中..." : "提交答案"}
					</button>
				</div>
			)}

			{mode === "revealed" && (
				<div className="mt-4 space-y-3">
					{feedback === "correct" ? (
						<div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
							✅ 答对了！掌握度 +20
						</div>
					) : (
						<div className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-800">
							❌ 答错了，掌握度已重置。再看看解析吧。
						</div>
					)}

					<div className="rounded-lg bg-slate-50 p-4 text-sm">
						<p>
							<span className="font-medium text-slate-700">你的答案：</span>
							{userInput || "（未填写）"}
						</p>
						<p className="mt-2">
							<span className="font-medium text-emerald-700">正确答案：</span>
							{question.answer}
						</p>
						<p className="mt-2">
							<span className="font-medium text-indigo-700">AI 诊断：</span>
							{question.aiAnalysis}
						</p>
					</div>
				</div>
			)}
		</section>
	);
}
