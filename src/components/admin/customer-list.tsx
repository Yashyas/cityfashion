"use client";

import { useMemo } from "react";
import { Search, User, Users } from "lucide-react";

import { CustomerDetailSheet } from "@/components/admin/customer-detail-sheet";
import { getPlanConfig } from "@/config/shop";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminStore, type PlanFilter } from "@/stores/use-admin-store";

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
  activeStreaks: number;
  completedStreaks: number;
  pendingCodes: number;
}

const planFilters: { value: PlanFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "CLASSIC", label: "Classic (0 Bonus)" },
  { value: "BONUS", label: "Express (2 Bonus)" },
  { value: "COMPLETED", label: "Completed" },
  { value: "NO_PLAN", label: "No Plan" },
];

function planBadge(card: SerializedCustomer["activeCard"]) {
  if (!card) return "No Plan";
  return getPlanConfig(card.bonusCount).title;
}

export function CustomerList({
  customers,
  stats,
}: {
  customers: SerializedCustomer[];
  stats: CustomerStats;
}) {
  const searchQuery = useAdminStore((state) => state.searchQuery);
  const planFilter = useAdminStore((state) => state.planFilter);
  const setSearchQuery = useAdminStore((state) => state.setSearchQuery);
  const setPlanFilter = useAdminStore((state) => state.setPlanFilter);
  const openCustomerSheet = useAdminStore((state) => state.openCustomerSheet);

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

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card px-4 py-3">
          <p className="text-sm text-muted-foreground">Total Customers</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {stats.totalCustomers}
          </p>
        </div>
        <div className="rounded-xl border bg-card px-4 py-3">
          <p className="text-sm text-muted-foreground">Active Streaks</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {stats.activeStreaks}
          </p>
          <p className="text-xs text-muted-foreground">
            {stats.completedStreaks} completed
          </p>
        </div>
        <div className="rounded-xl border bg-card px-4 py-3">
          <p className="text-sm text-muted-foreground">Pending Codes</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {stats.pendingCodes}
          </p>
        </div>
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

        <Select
          value={planFilter}
          onValueChange={(value) => {
            if (value) setPlanFilter(value as PlanFilter);
          }}
        >
          <SelectTrigger aria-label="Filter by plan" className="h-11 sm:w-40">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            {planFilters.map((filter) => (
              <SelectItem key={filter.value} value={filter.value}>
                {filter.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
                className="flex min-h-16 w-full items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <User className="size-4" aria-hidden="true" />
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-sm font-medium">
                      {customer.name}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {customer.email}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                  {customer.completedCardsCount > 0 && (
                    <Badge variant="secondary">Completed</Badge>
                  )}
                  {customer.activeCard?.pendingCode && (
                    <Badge variant="outline">
                      Pending · {customer.activeCard.pendingCode}
                    </Badge>
                  )}
                  <Badge variant="outline">
                    {planBadge(customer.activeCard)}
                  </Badge>
                  <span className="min-w-14 text-right text-sm tabular-nums text-muted-foreground">
                    {customer.activeCard
                      ? `${customer.activeCard.validatedCount} / ${customer.activeCard.targetCount}`
                      : "—"}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      <CustomerDetailSheet customers={customers} />
    </div>
  );
}
