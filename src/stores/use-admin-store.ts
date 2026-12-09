import { create } from "zustand";

export type PlanFilter =
  | "ALL"
  | "CLASSIC"
  | "BONUS"
  | "PENDING"
  | "COMPLETED"
  | "NO_PLAN";

export type HistoryDateFilter = "ALL" | "TODAY" | "LAST_7_DAYS";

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

export interface SerializedValidationHistoryItem {
  code: string;
  validatedAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  bonusCount: number;
  targetCount: number;
  cardStatus: "ACTIVE" | "COMPLETED";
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
  hasLoadedHistory: boolean;
  isHistoryStale: boolean;
  historyItems: SerializedValidationHistoryItem[];
  historyHasMore: boolean;
  historyNextCursor: string | null;
  historySearch: string;
  historyDateFilter: HistoryDateFilter;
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
  setHistoryData: (data: {
    items: SerializedValidationHistoryItem[];
    hasMore: boolean;
    nextCursor: string | null;
  }) => void;
  appendHistoryData: (data: {
    items: SerializedValidationHistoryItem[];
    hasMore: boolean;
    nextCursor: string | null;
  }) => void;
  setHistorySearch: (historySearch: string) => void;
  setHistoryDateFilter: (historyDateFilter: HistoryDateFilter) => void;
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
  hasLoadedHistory: false,
  isHistoryStale: false,
  historyItems: [],
  historyHasMore: false,
  historyNextCursor: null,
  historySearch: "",
  historyDateFilter: "ALL",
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
      isHistoryStale: true,
      recentValidations: [entry, ...state.recentValidations].slice(0, 10),
    })),
  setHistoryData: ({ items, hasMore, nextCursor }) =>
    set({
      hasLoadedHistory: true,
      isHistoryStale: false,
      historyItems: items,
      historyHasMore: hasMore,
      historyNextCursor: nextCursor,
    }),
  appendHistoryData: ({ items, hasMore, nextCursor }) =>
    set((state) => {
      const existingCodes = new Set(state.historyItems.map((item) => item.code));
      const newItems = items.filter((item) => !existingCodes.has(item.code));
      return {
        historyItems: [...state.historyItems, ...newItems],
        historyHasMore: hasMore,
        historyNextCursor: nextCursor,
      };
    }),
  setHistorySearch: (historySearch) => set({ historySearch }),
  setHistoryDateFilter: (historyDateFilter) => set({ historyDateFilter }),
}));
