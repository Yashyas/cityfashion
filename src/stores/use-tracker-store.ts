import { create } from "zustand";

export interface SerializedCompletedCard {
  id: string;
  targetCount: number;
  bonusCount: number;
  validatedCount: number;
  completedAt: string | null;
}

export interface SerializedActiveCard {
  id: string;
  targetCount: number;
  bonusCount: number;
  validatedCount: number;
  pendingCode: string | null;
}

interface TrackerState {
  hasLoaded: boolean;
  activeCard: SerializedActiveCard | null;
  completedCards: SerializedCompletedCard[];
  pendingCode: string | null;
  isSubmitting: boolean;
  setTrackerData: (data: {
    activeCard: SerializedActiveCard | null;
    completedCards: SerializedCompletedCard[];
  }) => void;
  setPendingCode: (code: string | null) => void;
  setSubmitting: (val: boolean) => void;
  reset: () => void;
}

export const useTrackerStore = create<TrackerState>((set) => ({
  hasLoaded: false,
  activeCard: null,
  completedCards: [],
  pendingCode: null,
  isSubmitting: false,
  setTrackerData: ({ activeCard, completedCards }) =>
    set({
      hasLoaded: true,
      activeCard,
      completedCards,
      pendingCode: activeCard?.pendingCode ?? null,
    }),
  setPendingCode: (pendingCode) =>
    set((state) => ({
      pendingCode,
      activeCard: state.activeCard
        ? { ...state.activeCard, pendingCode }
        : null,
    })),
  setSubmitting: (isSubmitting) => set({ isSubmitting }),
  reset: () =>
    set({
      hasLoaded: false,
      activeCard: null,
      completedCards: [],
      pendingCode: null,
      isSubmitting: false,
    }),
}));
