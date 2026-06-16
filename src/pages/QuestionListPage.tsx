import { QuestionCard } from "@/components/question/QuestionCard";
import { useDemoQuestions } from "@/hooks/useQuestions";

export function QuestionListPage() {
	const { data, isLoading, isError } = useDemoQuestions(1);
	const questions = data?.data ?? [];

	if (isLoading) {
		return (
			<div className="space-y-3">
				{["skeleton-a", "skeleton-b", "skeleton-c"].map((id) => (
					<div
						key={id}
						className="h-28 animate-pulse rounded-xl bg-slate-200"
					/>
				))}
			</div>
		);
	}

	if (isError) {
		return (
			<p className="text-center text-sm text-rose-600">加载错题列表失败</p>
		);
	}

	if (questions.length === 0) {
		return (
			<div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
				<p className="text-4xl">📭</p>
				<p className="mt-2 font-medium text-slate-700">暂无错题</p>
				<p className="mt-1 text-sm text-slate-500">
					Demo 环境使用预置数据，请检查 MSW 是否正常启动。
				</p>
			</div>
		);
	}

	const mastered = questions.filter((q) => q.mastery >= 100).length;

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<h2 className="text-lg font-bold text-slate-900">我的错题本</h2>
				<span className="text-sm text-slate-500">
					共 {data?.total ?? 0} 题 · 已掌握 {mastered} 题
				</span>
			</div>

			<div className="space-y-3">
				{questions.map((q) => (
					<QuestionCard
						key={q.id}
						question={q}
						highlight={q.mastery < 100 && q.errorStreak >= 3}
					/>
				))}
			</div>
		</div>
	);
}
