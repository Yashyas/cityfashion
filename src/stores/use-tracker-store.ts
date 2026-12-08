import { create } from "zustand";

interface TrackerState {
  pendingCode: string | null;
  isSubmitting: boolean;
  setPendingCode: (code: string | null) => void;
  setSubmitting: (val: boolean) => void;
  reset: () => void;
}

export const useTrackerStore = create<TrackerState>((set) => ({
  pendingCode: null,
  isSubmitting: false,
  setPendingCode: (pendingCode) => set({ pendingCode }),
  setSubmitting: (isSubmitting) => set({ isSubmitting }),
  reset: () => set({ pendingCode: null, isSubmitting: false }),
}));

