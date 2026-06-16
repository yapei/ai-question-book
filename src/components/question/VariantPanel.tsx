import { useState } from "react";
import { useSubmitReview, useVariants } from "@/hooks/useQuestions";
import { useUiStore } from "@/store/useUiStore";
import type { Question, Variant } from "@/types";

interface VariantPanelProps {
	question: Question;
	onReviewed: () => void;
}

export function VariantPanel({ question, onReviewed }: VariantPanelProps) {
	const [activeVariant, setActiveVariant] = useState<Variant | null>(null);
	const [userInput, setUserInput] = useState("");
	const [result, setResult] = useState<"correct" | "wrong" | null>(null);
	const [started, setStarted] = useState(false);

	const variantsQuery = useVariants(question.id, started);
	const submitReview = useSubmitReview();
	const showXp = useUiStore((s) => s.showXp);

	const variants = variantsQuery.data ?? question.variants ?? [];

	const handleLoad = () => {
		setStarted(true);
	};

	const handleSubmit = async () => {
		if (!activeVariant) return;

		const normalized = userInput.trim().toLowerCase();
		const expected = activeVariant.answer.trim().toLowerCase();
		const isCorrect =
			normalized === expected ||
			normalized.replace(/\s/g, "") === expected.replace(/\s/g, "");

		setResult(isCorrect ? "correct" : "wrong");

		const res = await submitReview.mutateAsync({
			id: question.id,
			actionType: "VARIANT_TRAINING",
			isCorrect,
			variantId: activeVariant.id,
		});

		if (res.xpEarned && res.xpEarned > 0) {
			showXp(res.xpEarned);
		}

		onReviewed();
	};

	return (
		<section className="rounded-xl border border-violet-200 bg-violet-50/50 p-5">
			<h3 className="font-semibold text-violet-900">变式训练 · 举一反三</h3>
			<p className="mt-1 text-sm text-violet-700">
				同知识点不同题干，验证是否真正掌握。
			</p>

			{!started && (
				<button
					type="button"
					onClick={handleLoad}
					className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
				>
					生成变式题
				</button>
			)}

			{started && variantsQuery.isLoading && (
				<p className="mt-4 animate-pulse text-sm text-violet-600">
					AI 正在生成变式题...
				</p>
			)}

			{started && variants.length > 0 && !activeVariant && (
				<ul className="mt-4 space-y-2">
					{variants.map((v) => (
						<li key={v.id}>
							<button
								type="button"
								onClick={() => {
									setActiveVariant(v);
									setUserInput("");
									setResult(null);
								}}
								className="w-full rounded-lg border border-violet-200 bg-white px-4 py-3 text-left text-sm hover:border-violet-400"
							>
								<span className="line-clamp-2">{v.content}</span>
								{v.isPassed && (
									<span className="mt-1 block text-xs text-emerald-600">
										已完成 ✓
									</span>
								)}
							</button>
						</li>
					))}
				</ul>
			)}

			{activeVariant && (
				<div className="mt-4 space-y-3">
					<p className="text-sm font-medium text-slate-800">
						{activeVariant.content}
					</p>
					{!result ? (
						<>
							<input
								value={userInput}
								onChange={(e) => setUserInput(e.target.value)}
								placeholder="输入答案..."
								className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200"
							/>
							<button
								type="button"
								onClick={handleSubmit}
								disabled={!userInput.trim() || submitReview.isPending}
								className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50"
							>
								提交变式答案
							</button>
						</>
					) : (
						<div
							className={`rounded-lg px-4 py-3 text-sm ${
								result === "correct"
									? "bg-emerald-50 text-emerald-800"
									: "bg-rose-50 text-rose-800"
							}`}
						>
							{result === "correct"
								? "✅ 变式答对！掌握度 +30"
								: "❌ 变式答错，掌握度 -10"}
							<p className="mt-2">正确答案：{activeVariant.answer}</p>
						</div>
					)}
				</div>
			)}
		</section>
	);
}
