import { useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { MasteryBar } from "@/components/question/MasteryBar";
import { RedoPanel } from "@/components/question/RedoPanel";
import { TagList } from "@/components/question/TagList";
import { VariantPanel } from "@/components/question/VariantPanel";
import { queryKeys, useQuestion } from "@/hooks/useQuestions";
import { ERROR_TYPE_LABELS } from "@/lib/labels";

export function QuestionDetailPage() {
	const { id = "" } = useParams();
	const queryClient = useQueryClient();
	const { data: question, isLoading, isError } = useQuestion(id);

	const handleReviewed = () => {
		queryClient.invalidateQueries({ queryKey: queryKeys.detail(id) });
		queryClient.invalidateQueries({ queryKey: queryKeys.today });
	};

	if (isLoading) {
		return (
			<div className="animate-pulse space-y-4">
				<div className="h-8 w-2/3 rounded bg-slate-200" />
				<div className="h-24 rounded-xl bg-slate-200" />
				<div className="h-40 rounded-xl bg-slate-200" />
			</div>
		);
	}

	if (isError || !question) {
		return (
			<div className="text-center">
				<p className="text-slate-600">题目不存在</p>
				<Link
					to="/questions"
					className="mt-2 inline-block text-sm text-indigo-600"
				>
					返回错题本
				</Link>
			</div>
		);
	}

	return (
		<div className="space-y-5">
			<Link to="/questions" className="text-sm text-indigo-600 hover:underline">
				← 返回错题本
			</Link>

			<article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
				<div className="mb-3 flex flex-wrap items-center gap-2">
					<span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
						{ERROR_TYPE_LABELS[question.errorType]}
					</span>
					{question.mastery >= 100 && (
						<span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
							长期记忆库
						</span>
					)}
				</div>

				<h1 className="text-lg font-semibold leading-relaxed text-slate-900">
					{question.content}
				</h1>

				<div className="mt-4 space-y-2 rounded-lg bg-slate-50 p-4 text-sm">
					<p>
						<span className="font-medium text-rose-600">你的错误答案：</span>
						{question.userAnswer}
					</p>
					<p className="text-slate-400">
						<span className="font-medium">正确答案与 AI 解析</span> —
						完成重做后可见
					</p>
				</div>

				<div className="mt-4">
					<TagList tags={question.tags} />
				</div>

				<div className="mt-4 grid grid-cols-2 gap-3 text-center text-xs text-slate-500">
					<div className="rounded-lg bg-slate-50 py-2">
						<div className="font-semibold text-slate-800">
							{question.reviewCount}
						</div>
						复习次数
					</div>
					<div className="rounded-lg bg-slate-50 py-2">
						<div className="font-semibold text-slate-800">
							{question.errorStreak}
						</div>
						连续错误
					</div>
				</div>

				<div className="mt-4">
					<MasteryBar mastery={question.mastery} />
				</div>
			</article>

			<RedoPanel question={question} onReviewed={handleReviewed} />

			{question.mastery < 100 && (
				<VariantPanel question={question} onReviewed={handleReviewed} />
			)}
		</div>
	);
}
