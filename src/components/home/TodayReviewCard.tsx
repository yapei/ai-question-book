import { Link } from "react-router-dom";
import { MasteryBar } from "@/components/question/MasteryBar";
import type { Question } from "@/types";

interface TodayReviewCardProps {
	questions: Question[];
	loading?: boolean;
}

export function TodayReviewCard({ questions, loading }: TodayReviewCardProps) {
	if (loading) {
		return (
			<section className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-6 shadow-sm">
				<div className="animate-pulse space-y-3">
					<div className="h-6 w-32 rounded bg-indigo-100" />
					<div className="h-4 w-full rounded bg-indigo-50" />
					<div className="h-10 w-28 rounded-lg bg-indigo-100" />
				</div>
			</section>
		);
	}

	const first = questions[0];

	return (
		<section className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-6 shadow-sm">
			<div className="mb-1 text-xs font-semibold uppercase tracking-wide text-indigo-500">
				今日必刷
			</div>
			<h2 className="text-xl font-bold text-slate-900">
				{questions.length > 0
					? `还有 ${questions.length} 道题待复习`
					: "太棒了，今日任务已完成！"}
			</h2>
			<p className="mt-1 text-sm text-slate-600">
				{questions.length > 0
					? "先独立思考再查看解析，答对才能提升掌握度。"
					: "所有到期错题已掌握，继续保持！"}
			</p>

			{first && (
				<div className="mt-4 rounded-xl border border-indigo-100 bg-white/80 p-4">
					<p className="line-clamp-2 text-sm text-slate-700">{first.content}</p>
					<div className="mt-3">
						<MasteryBar mastery={first.mastery} />
					</div>
				</div>
			)}

			{first && (
				<Link
					to={`/questions/${first.id}`}
					className="mt-4 inline-flex items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
				>
					开始复习 →
				</Link>
			)}
		</section>
	);
}
