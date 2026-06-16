import { Link } from "react-router-dom";
import { needsWeakPointAlert } from "@/lib/mastery";
import type { Question } from "@/types";

interface WeakPointAlertProps {
	questions: Question[];
}

export function WeakPointAlert({ questions }: WeakPointAlertProps) {
	const weak = questions.filter(needsWeakPointAlert);

	if (weak.length === 0) return null;

	return (
		<section className="rounded-xl border border-rose-200 bg-rose-50 p-4">
			<h3 className="font-semibold text-rose-800">薄弱点预警</h3>
			<p className="mt-1 text-sm text-rose-700">
				以下知识点连续错误超过 3 次，建议专项突破：
			</p>
			<ul className="mt-3 space-y-2">
				{weak.map((q) => (
					<li key={q.id}>
						<Link
							to={`/questions/${q.id}`}
							className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm text-rose-900 shadow-sm transition hover:bg-rose-50"
						>
							<span className="line-clamp-1 flex-1">
								{q.tags[0]?.name ?? "未知知识点"}
							</span>
							<span className="ml-2 shrink-0 text-xs font-medium text-rose-600">
								去突破 →
							</span>
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}
