import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	fetchDemoQuestions,
	fetchQuestion,
	fetchTodayQuestions,
	fetchVariants,
	resetDemoEnv,
	submitReview,
} from "@/lib/api";

export const queryKeys = {
	today: ["questions", "today"] as const,
	demo: (page: number) => ["questions", "demo", page] as const,
	detail: (id: string) => ["questions", id] as const,
	variants: (id: string) => ["variants", id] as const,
};

export function useTodayQuestions() {
	return useQuery({
		queryKey: queryKeys.today,
		queryFn: fetchTodayQuestions,
	});
}

export function useDemoQuestions(page = 1) {
	return useQuery({
		queryKey: queryKeys.demo(page),
		queryFn: () => fetchDemoQuestions(page),
	});
}

export function useQuestion(id: string) {
	return useQuery({
		queryKey: queryKeys.detail(id),
		queryFn: () => fetchQuestion(id),
		enabled: Boolean(id),
	});
}

export function useVariants(id: string, enabled = false) {
	return useQuery({
		queryKey: queryKeys.variants(id),
		queryFn: () => fetchVariants(id),
		enabled: Boolean(id) && enabled,
	});
}

export function useSubmitReview() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			actionType,
			isCorrect,
			variantId,
		}: {
			id: string;
			actionType: "REDO" | "VARIANT_TRAINING";
			isCorrect: boolean;
			variantId?: string;
		}) => submitReview(id, actionType, isCorrect, variantId),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: queryKeys.today });
			queryClient.invalidateQueries({ queryKey: ["questions", "demo"] });
			queryClient.setQueryData(queryKeys.detail(data.id), data);
		},
	});
}

export function useResetDemo() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: resetDemoEnv,
		onSuccess: () => {
			queryClient.invalidateQueries();
		},
	});
}
