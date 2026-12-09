import { create } from "zustand";

export type PlanFilter =
  | "ALL"
  | "CLASSIC"
  | "BONUS"
  | "PENDING"
  | "COMPLETED"
  | "NO_PLAN";

export interface ValidationLogEntry {
  code: string;
  customerName: string;
  customerEmail: string;
  validatedCount: number;
  targetCount: number;
  isCompleted: boolean;
  timestamp: string;
}

interface AdminState {
  searchQuery: string;
  planFilter: PlanFilter;
  selectedCustomerId: string | null;
  recentValidations: ValidationLogEntry[];
  setSearchQuery: (searchQuery: string) => void;
  setPlanFilter: (planFilter: PlanFilter) => void;
  openCustomerSheet: (customerId: string) => void;
  closeCustomerSheet: () => void;
  addValidation: (entry: ValidationLogEntry) => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  searchQuery: "",
  planFilter: "ALL",
  selectedCustomerId: null,
  recentValidations: [],
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setPlanFilter: (planFilter) => set({ planFilter }),
  openCustomerSheet: (selectedCustomerId) => set({ selectedCustomerId }),
  closeCustomerSheet: () => set({ selectedCustomerId: null }),
  addValidation: (entry) =>
    set((state) => ({
      recentValidations: [entry, ...state.recentValidations].slice(0, 10),
    })),
}));
