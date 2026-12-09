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

export interface SerializedCustomerProfile {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  createdAt: string;
}

interface TrackerState {
  hasLoaded: boolean;
  activeCard: SerializedActiveCard | null;
  completedCards: SerializedCompletedCard[];
  pendingCode: string | null;
  isSubmitting: boolean;
  hasLoadedProfile: boolean;
  profile: SerializedCustomerProfile | null;
  setTrackerData: (data: {
    activeCard: SerializedActiveCard | null;
    completedCards: SerializedCompletedCard[];
  }) => void;
  setProfileData: (profile: SerializedCustomerProfile) => void;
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
  hasLoadedProfile: false,
  profile: null,
  setTrackerData: ({ activeCard, completedCards }) =>
    set({
      hasLoaded: true,
      activeCard,
      completedCards,
      pendingCode: activeCard?.pendingCode ?? null,
    }),
  setProfileData: (profile) =>
    set({
      hasLoadedProfile: true,
      profile,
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
      hasLoadedProfile: false,
      profile: null,
    }),
}));
