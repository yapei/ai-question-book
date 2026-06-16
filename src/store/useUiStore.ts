import { create } from "zustand";

interface UiState {
	xpToast: { amount: number; visible: boolean } | null;
	showXp: (amount: number) => void;
	hideXp: () => void;
}

export const useUiStore = create<UiState>((set) => ({
	xpToast: null,
	showXp: (amount) => set({ xpToast: { amount, visible: true } }),
	hideXp: () => set({ xpToast: null }),
}));
