"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  Clock,
  RefreshCw,
  Search,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { getAdminCustomersAction } from "@/actions/admin.actions";
import { CustomerDetailSheet } from "@/components/admin/customer-detail-sheet";
import { getPlanConfig } from "@/config/shop";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAdminStore,
  type CustomerStats,
  type PlanFilter,
  type SerializedCustomer,
} from "@/stores/use-admin-store";

const planFilters: { value: PlanFilter; label: string }[] = [
  { value: "ALL", label: "All Customers" },
  { value: "PENDING", label: "Pending Code" },
  { value: "CLASSIC", label: "10-Visit Classic" },
  { value: "BONUS", label: "10-Visit Express (2 Bonus)" },
  { value: "COMPLETED", label: "Has Completed Card" },
  { value: "NO_PLAN", label: "No Active Plan" },
];

const emptyStats: CustomerStats = {
  totalCustomers: 0,
  customersWithPhone: 0,
  activeStreaks: 0,
  classicCount: 0,
  bonusCount: 0,
  completedStreaks: 0,
  totalValidatedVisits: 0,
  pendingCodes: 0,
};

function planBadge(card: SerializedCustomer["activeCard"]) {
  if (!card) return "No Plan";
  return getPlanConfig(card.bonusCount).title;
}

function CustomerListSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading customers">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col justify-between gap-2 rounded-xl border border-border/80 bg-card p-3.5 sm:p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="h-3 w-20 animate-pulse rounded bg-muted sm:h-4" />
              <div className="size-7 shrink-0 animate-pulse rounded-lg bg-muted" />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="h-6 w-14 animate-pulse rounded bg-muted sm:h-7" />
              <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-3 rounded-xl border border-border/80 bg-card p-4"
          >
            <div className="flex w-full items-center gap-3">
              <div className="size-9 shrink-0 animate-pulse rounded-full bg-muted" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
                <div className="h-3 w-48 max-w-full animate-pulse rounded bg-muted" />
              </div>
              <div className="h-4 w-12 shrink-0 animate-pulse rounded bg-muted" />
            </div>
            <div className="flex w-full items-center justify-between gap-2 border-t border-border/60 pt-2.5">
              <div className="h-6 w-24 animate-pulse rounded-md bg-muted" />
              <div className="h-6 w-20 animate-pulse rounded-md bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CustomerList() {
  const hasLoadedCustomers = useAdminStore((state) => state.hasLoadedCustomers);
  const isCustomersStale = useAdminStore((state) => state.isCustomersStale);
  const customers = useAdminStore((state) => state.customers);
  const stats = useAdminStore((state) => state.stats);
  const setCustomersData = useAdminStore((state) => state.setCustomersData);
  const searchQuery = useAdminStore((state) => state.searchQuery);
  const planFilter = useAdminStore((state) => state.planFilter);
  const setSearchQuery = useAdminStore((state) => state.setSearchQuery);
  const setPlanFilter = useAdminStore((state) => state.setPlanFilter);
  const openCustomerSheet = useAdminStore((state) => state.openCustomerSheet);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadCustomers = useCallback(async () => {
    try {
      const res = await getAdminCustomersAction();
      if (res.ok) {
        setCustomersData(res.data.customers, res.data.stats);
      } else {
        toast.error("Could not load customers", { description: res.error });
      }
    } catch {
      toast.error("Could not load customers", {
        description: "Please try again.",
      });
    } finally {
      setIsRefreshing(false);
    }
  }, [setCustomersData]);

  useEffect(() => {
    if (!hasLoadedCustomers || isCustomersStale) {
      void loadCustomers();
    }
  }, [hasLoadedCustomers, isCustomersStale, loadCustomers]);

  function handleRefresh() {
    if (isRefreshing) return;
    setIsRefreshing(true);
    void loadCustomers();
  }

  const filteredCustomers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return customers.filter((customer) => {
      const matchesSearch =
        !query ||
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        (customer.phoneNumber?.toLowerCase().includes(query) ?? false);
      if (!matchesSearch) return false;

      switch (planFilter) {
        case "PENDING":
          return Boolean(customer.activeCard?.pendingCode);
        case "CLASSIC":
          return customer.activeCard?.bonusCount === 0;
        case "BONUS":
          return (customer.activeCard?.bonusCount ?? 0) >= 2;
        case "COMPLETED":
          return customer.completedCardsCount > 0;
        case "NO_PLAN":
          return !customer.activeCard && customer.completedCardsCount === 0;
        default:
          return true;
      }
    });
  }, [customers, searchQuery, planFilter]);

  // Only the very first visit shows a skeleton. Cached data renders instantly.
  if (!hasLoadedCustomers && !stats) {
    return <CustomerListSkeleton />;
  }

  const currentStats = stats ?? emptyStats;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        <div className="flex flex-col justify-between gap-2 rounded-xl border border-border/80 bg-card p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground sm:text-sm">
              Customers
            </p>
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
              <Users className="size-3.5" aria-hidden="true" />
            </span>
          </div>
          <div>
            <p className="text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
              {currentStats.totalCustomers}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground tabular-nums sm:text-xs">
              {currentStats.customersWithPhone} with phone
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-xl border border-border/80 bg-card p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground sm:text-sm">
              Active Streaks
            </p>
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" />
            </span>
          </div>
          <div>
            <p className="text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
              {currentStats.activeStreaks}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground tabular-nums sm:text-xs">
              {currentStats.classicCount} Classic · {currentStats.bonusCount} Express
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-xl border border-border/80 bg-card p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground sm:text-sm">
              Completed
            </p>
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
              <Award className="size-3.5" aria-hidden="true" />
            </span>
          </div>
          <div>
            <p className="text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
              {currentStats.completedStreaks}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground tabular-nums sm:text-xs">
              {currentStats.totalValidatedVisits} visits stamped
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            setPlanFilter(planFilter === "PENDING" ? "ALL" : "PENDING")
          }
          className="flex flex-col justify-between gap-2 rounded-xl border border-border/80 bg-card p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-4"
        >
          <div className="flex w-full items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground sm:text-sm">
              Pending Codes
            </p>
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
              <Clock className="size-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="w-full">
            <p className="text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
              {currentStats.pendingCodes}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground sm:text-xs">
              {currentStats.pendingCodes > 0
                ? "Tap to view waiting"
                : "All codes cleared"}
            </p>
          </div>
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Label htmlFor="customer-search" className="sr-only">
            Search customers
          </Label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="customer-search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by name, email, or phone"
            autoComplete="off"
            className="h-11 pl-9"
          />
        </div>

        <div className="flex items-center gap-2 sm:w-auto">
          <Select
            value={planFilter}
            onValueChange={(value) => {
              if (value) setPlanFilter(value as PlanFilter);
            }}
          >
            <SelectTrigger aria-label="Filter by plan" className="h-11 flex-1 sm:w-56 sm:flex-none">
              <SelectValue placeholder="Filter">
                {planFilters.find((f) => f.value === planFilter)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {planFilters.map((filter) => (
                <SelectItem key={filter.value} value={filter.value}>
                  {filter.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            disabled={isRefreshing}
            aria-label="Refresh customers"
            className="size-11 shrink-0"
          >
            <RefreshCw
              className={isRefreshing ? "size-4 animate-spin" : "size-4"}
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>

      <p className="text-xs tabular-nums text-muted-foreground">
        Showing {filteredCustomers.length} of {customers.length} customers
      </p>

      {filteredCustomers.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed bg-card px-4 py-12 text-center">
          <Users className="size-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium">No customers found</p>
          <p className="text-sm text-muted-foreground">
            Try a different name, email, or plan filter.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredCustomers.map((customer) => (
            <li key={customer.id}>
              <button
                type="button"
                onClick={() => openCustomerSheet(customer.id)}
                className="flex w-full flex-col gap-3 rounded-xl border border-border/80 bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <User className="size-4" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-sm font-medium text-foreground">
                        {customer.name}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {customer.email}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="text-sm font-semibold tabular-nums text-foreground">
                      {customer.activeCard
                        ? `${customer.activeCard.validatedCount} / ${customer.activeCard.targetCount}`
                        : "—"}
                    </span>
                    <p className="text-[11px] text-muted-foreground">
                      check-ins
                    </p>
                  </div>
                </div>

                <div className="grid w-full grid-cols-2 items-center gap-2 border-t border-border/60 pt-2.5">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className="max-w-full truncate">
                      {planBadge(customer.activeCard)}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {customer.activeCard?.pendingCode && (
                      <Badge variant="outline" className="font-mono text-xs">
                        {customer.activeCard.pendingCode}
                      </Badge>
                    )}
                    {customer.completedCardsCount > 0 && (
                      <Badge variant="secondary" className="tabular-nums">
                        {customer.completedCardsCount} completed
                      </Badge>
                    )}
                    {!customer.activeCard?.pendingCode &&
                      customer.completedCardsCount === 0 && (
                        <span className="truncate text-xs text-muted-foreground tabular-nums">
                          {customer.phoneNumber ?? "No pending code"}
                        </span>
                      )}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      <CustomerDetailSheet />
    </div>
  );
}
