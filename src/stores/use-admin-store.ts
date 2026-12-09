import { create } from "zustand";

export type PlanFilter =
  | "ALL"
  | "CLASSIC"
  | "BONUS"
  | "PENDING"
  | "COMPLETED"
  | "NO_PLAN";

export interface SerializedCustomer {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  createdAt: string;
  completedCardsCount: number;
  activeCard: {
    targetCount: number;
    bonusCount: number;
    validatedCount: number;
    pendingCode: string | null;
  } | null;
}

export interface CustomerStats {
  totalCustomers: number;
  customersWithPhone: number;
  activeStreaks: number;
  classicCount: number;
  bonusCount: number;
  completedStreaks: number;
  totalValidatedVisits: number;
  pendingCodes: number;
}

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
  hasLoadedCustomers: boolean;
  isCustomersStale: boolean;
  customers: SerializedCustomer[];
  stats: CustomerStats | null;
  searchQuery: string;
  planFilter: PlanFilter;
  selectedCustomerId: string | null;
  recentValidations: ValidationLogEntry[];
  setCustomersData: (
    customers: SerializedCustomer[],
    stats: CustomerStats
  ) => void;
  markCustomersStale: () => void;
  setSearchQuery: (searchQuery: string) => void;
  setPlanFilter: (planFilter: PlanFilter) => void;
  openCustomerSheet: (customerId: string) => void;
  closeCustomerSheet: () => void;
  addValidation: (entry: ValidationLogEntry) => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  hasLoadedCustomers: false,
  isCustomersStale: false,
  customers: [],
  stats: null,
  searchQuery: "",
  planFilter: "ALL",
  selectedCustomerId: null,
  recentValidations: [],
  setCustomersData: (customers, stats) =>
    set({
      hasLoadedCustomers: true,
      isCustomersStale: false,
      customers,
      stats,
    }),
  markCustomersStale: () => set({ isCustomersStale: true }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setPlanFilter: (planFilter) => set({ planFilter }),
  openCustomerSheet: (selectedCustomerId) => set({ selectedCustomerId }),
  closeCustomerSheet: () => set({ selectedCustomerId: null }),
  addValidation: (entry) =>
    set((state) => ({
      isCustomersStale: true,
      recentValidations: [entry, ...state.recentValidations].slice(0, 10),
    })),
}));
