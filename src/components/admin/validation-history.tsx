"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { History, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";

import { getValidationHistoryAction } from "@/actions/admin.actions";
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
import { getPlanConfig } from "@/config/shop";
import { useAdminStore, type HistoryDateFilter } from "@/stores/use-admin-store";

const historyPageSize = 20;

const dateFilters: { value: HistoryDateFilter; label: string }[] = [
  { value: "ALL", label: "All Time" },
  { value: "TODAY", label: "Today" },
  { value: "LAST_7_DAYS", label: "Last 7 Days" },
];

function formatValidatedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function ValidationHistorySkeleton() {
  return (
    <div
      className="flex flex-col gap-3"
      aria-busy="true"
      aria-label="Loading validation history"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-2.5 rounded-xl border border-border/80 bg-card p-4"
          >
            <div className="flex w-full items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
                <div className="h-3 w-48 max-w-full animate-pulse rounded bg-muted" />
              </div>
              <div className="h-6 w-14 shrink-0 animate-pulse rounded-md bg-muted" />
            </div>
            <div className="flex w-full items-center justify-between gap-2 border-t border-border/60 pt-2.5">
              <div className="h-3 w-28 animate-pulse rounded bg-muted" />
              <div className="h-3 w-32 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ValidationHistory() {
  const hasLoadedHistory = useAdminStore((state) => state.hasLoadedHistory);
  const isHistoryStale = useAdminStore((state) => state.isHistoryStale);
  const historyItems = useAdminStore((state) => state.historyItems);
  const historyHasMore = useAdminStore((state) => state.historyHasMore);
  const historyNextCursor = useAdminStore((state) => state.historyNextCursor);
  const historySearch = useAdminStore((state) => state.historySearch);
  const historyDateFilter = useAdminStore((state) => state.historyDateFilter);
  const setHistoryData = useAdminStore((state) => state.setHistoryData);
  const appendHistoryData = useAdminStore((state) => state.appendHistoryData);
  const setHistorySearch = useAdminStore((state) => state.setHistorySearch);
  const setHistoryDateFilter = useAdminStore((state) => state.setHistoryDateFilter);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState(historySearch);

  // A fresh, already-loaded store renders instantly on mount without refetching.
  const lastLoadedQueryRef = useRef<string | null>(
    hasLoadedHistory && !isHistoryStale
      ? `${historySearch}|${historyDateFilter}`
      : null
  );
  const requestIdRef = useRef(0);

  const loadHistory = useCallback(
    async (cursor: string | null = null) => {
      const requestId = ++requestIdRef.current;
      if (cursor) setIsLoadingMore(true);
      else setIsRefreshing(true);

      const { historySearch: search, historyDateFilter: dateFilter } =
        useAdminStore.getState();

      try {
        const res = await getValidationHistoryAction({
          cursor,
          search,
          dateFilter,
          limit: historyPageSize,
        });
        if (requestIdRef.current !== requestId) return;

        if (res.ok) {
          if (cursor) appendHistoryData(res.data);
          else setHistoryData(res.data);
        } else {
          toast.error("Could not load validation history", {
            description: res.error,
          });
        }
      } catch {
        if (requestIdRef.current !== requestId) return;
        toast.error("Could not load validation history", {
          description: "Please try again.",
        });
      } finally {
        if (requestIdRef.current === requestId) {
          setIsRefreshing(false);
          setIsLoadingMore(false);
        }
      }
    },
    [appendHistoryData, setHistoryData]
  );

  useEffect(() => {
    if (debouncedSearch !== historySearch) return;

    const queryKey = `${historySearch}|${historyDateFilter}`;
    if (
      hasLoadedHistory &&
      !isHistoryStale &&
      lastLoadedQueryRef.current === queryKey
    ) {
      return;
    }

    lastLoadedQueryRef.current = queryKey;
    void loadHistory();
  }, [
    hasLoadedHistory,
    isHistoryStale,
    debouncedSearch,
    historySearch,
    historyDateFilter,
    loadHistory,
  ]);

  useEffect(() => {
    if (debouncedSearch === historySearch) return;
    const timer = setTimeout(() => setDebouncedSearch(historySearch), 300);
    return () => clearTimeout(timer);
  }, [debouncedSearch, historySearch]);

  function handleRefresh() {
    if (isRefreshing) return;
    lastLoadedQueryRef.current = `${historySearch}|${historyDateFilter}`;
    void loadHistory();
  }

  function handleLoadMore() {
    if (isLoadingMore || !historyNextCursor) return;
    void loadHistory(historyNextCursor);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Label htmlFor="history-search" className="sr-only">
            Search validation history
          </Label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="history-search"
            value={historySearch}
            onChange={(event) => setHistorySearch(event.target.value)}
            placeholder="Search by code, name, email, or phone"
            autoComplete="off"
            className="h-11 pl-9"
          />
        </div>

        <div className="flex items-center justify-end gap-2 sm:w-auto">
          <Select
            value={historyDateFilter}
            onValueChange={(value) => {
              if (value) setHistoryDateFilter(value as HistoryDateFilter);
            }}
          >
            <SelectTrigger
              aria-label="Filter by date"
              className="h-11 flex-1 sm:w-44 sm:flex-none"
            >
              <SelectValue placeholder="Filter">
                {dateFilters.find((f) => f.value === historyDateFilter)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {dateFilters.map((filter) => (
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
            aria-label="Refresh validation history"
            className="size-11 shrink-0"
          >
            <RefreshCw
              className={isRefreshing ? "size-4 animate-spin" : "size-4"}
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>

      {!hasLoadedHistory ? (
        <ValidationHistorySkeleton />
      ) : historyItems.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed bg-card px-4 py-12 text-center">
          <History className="size-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium">No validations found</p>
          <p className="text-sm text-muted-foreground">
            Try a different search or date range.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {historyItems.map((item) => (
            <li
              key={item.code}
              className="flex flex-col gap-2.5 rounded-xl border border-border/80 bg-card p-4"
            >
              <div className="flex w-full items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-sm font-medium text-foreground">
                    {item.customerName}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {item.customerEmail}
                    {item.customerPhone ? ` · ${item.customerPhone}` : ""}
                  </span>
                </div>
                <span className="shrink-0 rounded-md border border-border bg-secondary px-2 py-1 font-mono text-sm font-semibold tracking-wider text-foreground">
                  {item.code}
                </span>
              </div>

              <div className="flex w-full items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
                <span className="truncate">{getPlanConfig(item.bonusCount).title}</span>
                <time className="shrink-0 tabular-nums" dateTime={item.validatedAt}>
                  {formatValidatedAt(item.validatedAt)}
                </time>
              </div>
            </li>
          ))}
        </ul>
      )}

      {hasLoadedHistory && historyHasMore && (
        <div className="flex justify-center pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            className="h-11"
          >
            {isLoadingMore ? (
              <>
                <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
                Loading more…
              </>
            ) : (
              `Load More (${historyPageSize} per page)`
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
