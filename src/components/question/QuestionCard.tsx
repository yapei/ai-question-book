import { Link } from "react-router-dom";
import { ERROR_TYPE_LABELS } from "@/lib/labels";
import { needsWeakPointAlert } from "@/lib/mastery";
import type { Question } from "@/types";
import { MasteryBar } from "./MasteryBar";
import { TagList } from "./TagList";

interface QuestionCardProps {
	question: Question;
	highlight?: boolean;
}

export function QuestionCard({ question, highlight }: QuestionCardProps) {
	return (
		<Link
			to={`/questions/${question.id}`}
			className={`block rounded-xl border bg-white p-4 shadow-sm transition hover:shadow-md ${
				highlight
					? "border-indigo-300 ring-2 ring-indigo-100"
					: "border-slate-200"
			}`}
		>
			<div className="mb-2 flex items-start justify-between gap-2">
				<p className="line-clamp-2 flex-1 text-sm font-medium text-slate-800">
					{question.content}
				</p>
				<span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
					{ERROR_TYPE_LABELS[question.errorType]}
				</span>
			</div>

			<TagList tags={question.tags} />

			<div className="mt-3">
				<MasteryBar mastery={question.mastery} />
			</div>

			{needsWeakPointAlert(question) && (
				<p className="mt-2 text-xs font-medium text-rose-600">
					⚠️ 连续错误 {question.errorStreak} 次 · 建议专项突破
				</p>
			)}
		</Link>
	);
}
