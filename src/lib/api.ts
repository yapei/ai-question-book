import type { Question, Variant } from "@/types";

export interface PaginatedResponse<T> {
	data: T[];
	total: number;
	page: number;
	pageSize: number;
}

export async function fetchTodayQuestions(): Promise<Question[]> {
	const res = await fetch("/api/questions/today");
	if (!res.ok) throw new Error("Failed to fetch today questions");
	return res.json();
}

export async function fetchDemoQuestions(
	page = 1,
): Promise<PaginatedResponse<Question>> {
	const res = await fetch(`/api/questions/demo?page=${page}`);
	if (!res.ok) throw new Error("Failed to fetch questions");
	return res.json();
}

export async function fetchQuestion(id: string): Promise<Question> {
	const res = await fetch(`/api/questions/${id}`);
	if (!res.ok) throw new Error("Question not found");
	return res.json();
}

export async function fetchVariants(id: string): Promise<Variant[]> {
	const res = await fetch(`/api/questions/${id}/variants`, { method: "POST" });
	if (!res.ok) throw new Error("Failed to fetch variants");
	return res.json();
}

export async function submitReview(
	id: string,
	actionType: "REDO" | "VARIANT_TRAINING",
	isCorrect: boolean,
	variantId?: string,
): Promise<Question & { xpEarned?: number }> {
	const res = await fetch(`/api/questions/${id}/review`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ actionType, isCorrect, variantId }),
	});
	if (!res.ok) throw new Error("Failed to submit review");
	return res.json();
}

export async function resetDemoEnv(): Promise<void> {
	const res = await fetch("/api/env/reset", { method: "POST" });
	if (!res.ok) throw new Error("Failed to reset");
}
