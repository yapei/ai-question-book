import { masteryColor, masteryLabel } from "@/lib/labels";

interface MasteryBarProps {
	mastery: number;
	showLabel?: boolean;
}

export function MasteryBar({ mastery, showLabel = true }: MasteryBarProps) {
	return (
		<div className="space-y-1">
			{showLabel && (
				<div className="flex items-center justify-between text-xs text-slate-500">
					<span>掌握度</span>
					<span className="font-medium text-slate-700">
						{mastery}% · {masteryLabel(mastery)}
					</span>
				</div>
			)}
			<div className="h-2 overflow-hidden rounded-full bg-slate-200">
				<div
					className={`h-full rounded-full transition-all duration-500 ${masteryColor(mastery)}`}
					style={{ width: `${Math.min(mastery, 100)}%` }}
				/>
			</div>
		</div>
	);
}
