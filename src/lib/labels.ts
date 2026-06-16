import type { ErrorReason } from "@/types";

export const ERROR_TYPE_LABELS: Record<ErrorReason, string> = {
	CONCEPT: "概念模糊",
	CALCULATION: "计算失误",
	CARELESS: "审题不清",
};

export function masteryLabel(mastery: number): string {
	if (mastery >= 100) return "已掌握";
	if (mastery >= 60) return "基本掌握";
	if (mastery >= 30) return "需巩固";
	return "薄弱";
}

export function masteryColor(mastery: number): string {
	if (mastery >= 100) return "bg-emerald-500";
	if (mastery >= 60) return "bg-blue-500";
	if (mastery >= 30) return "bg-amber-500";
	return "bg-rose-500";
}
