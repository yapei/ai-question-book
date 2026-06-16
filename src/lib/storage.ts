import { initialQuestions } from "@/mock/seedData";
import type { Question } from "@/types";

const STORAGE_KEY = "aqb-questions";

export function loadQuestions(): Question[] {
	try {
		const stored = localStorage.getItem(STORAGE_KEY);
		if (stored) {
			return JSON.parse(stored) as Question[];
		}
	} catch {
		// fall through to seed data
	}
	return structuredClone(initialQuestions);
}

export function saveQuestions(questions: Question[]): void {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
}

export function resetQuestions(): Question[] {
	localStorage.removeItem(STORAGE_KEY);
	return structuredClone(initialQuestions);
}
