import type { Question } from "@/types";

const REVIEW_INTERVALS_DAYS = [1, 3, 7, 14, 30];

export function calculateNextReviewAt(reviewCount: number): string {
	const index = Math.min(
		Math.max(reviewCount - 1, 0),
		REVIEW_INTERVALS_DAYS.length - 1,
	);
	const days = REVIEW_INTERVALS_DAYS[index];
	return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

export function applyReviewResult(
	question: Question,
	actionType: "REDO" | "VARIANT_TRAINING",
	isCorrect: boolean,
): Question {
	const updated = { ...question };

	if (actionType === "REDO") {
		if (isCorrect) {
			updated.mastery = Math.min(100, updated.mastery + 20);
		} else {
			updated.mastery = 0;
			updated.errorStreak += 1;
		}
	} else if (isCorrect) {
		updated.mastery = Math.min(100, updated.mastery + 30);
	} else {
		updated.mastery = Math.max(0, updated.mastery - 10);
		updated.errorStreak += 1;
	}

	updated.reviewCount += 1;
	updated.updatedAt = new Date().toISOString();

	if (updated.mastery >= 60) {
		updated.nextReviewAt = calculateNextReviewAt(updated.reviewCount);
	}

	return updated;
}

export function isDueForReview(question: Question, now = new Date()): boolean {
	return question.mastery < 100 && new Date(question.nextReviewAt) <= now;
}

export function needsWeakPointAlert(question: Question): boolean {
	return question.errorStreak >= 3;
}
