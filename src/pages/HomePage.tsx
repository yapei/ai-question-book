import { TodayReviewCard } from "@/components/home/TodayReviewCard";
import { WeakPointAlert } from "@/components/home/WeakPointAlert";
import { QuestionCard } from "@/components/question/QuestionCard";
import { useTodayQuestions } from "@/hooks/useQuestions";

export function HomePage() {
	const { data: todayQuestions = [], isLoading } = useTodayQuestions();

	return (
		<div className="space-y-6">
			<TodayReviewCard questions={todayQuestions} loading={isLoading} />

			<WeakPointAlert questions={todayQuestions} />

			{todayQuestions.length > 1 && (
				<section>
					<h3 className="mb-3 text-sm font-semibold text-slate-700">
						更多待复习
					</h3>
					<div className="space-y-3">
						{todayQuestions.slice(1).map((q) => (
							<QuestionCard key={q.id} question={q} />
						))}
					</div>
				</section>
			)}
		</div>
	);
}
