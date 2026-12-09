"use client";

import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Award, Check } from "lucide-react";
import { getCustomerTrackerAction } from "@/actions/tracker.actions";
import { PlanSelector } from "@/components/customer/plan-selector";
import { StreakTracker } from "@/components/customer/streak-tracker";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPlanConfig } from "@/config/shop";
import { useTrackerStore } from "@/stores/use-tracker-store";

function TrackerSkeleton() {
  return (
    <div
      className="flex flex-col gap-8"
      role="status"
      aria-label="Loading your streak tracker"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
        <div className="h-6 w-16 animate-pulse rounded-full bg-muted" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 lg:col-span-7">
          <div className="h-6 w-40 animate-pulse rounded bg-muted" />
          <div className="h-4 w-28 animate-pulse rounded bg-muted" />
          <div className="h-2.5 w-full animate-pulse rounded-full bg-muted" />
          <div className="grid grid-cols-5 gap-2.5">
            {Array.from({ length: 10 }, (_, index) => (
              <div
                key={index}
                className="aspect-square min-h-11 animate-pulse rounded-lg bg-muted"
              />
            ))}
          </div>
          <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 lg:col-span-5">
          <div className="h-6 w-36 animate-pulse rounded bg-muted" />
          <div className="h-10 w-full animate-pulse rounded bg-muted" />
          <div className="h-11 w-full animate-pulse rounded-md bg-muted" />
        </div>
      </div>
    </div>
  );
}

export function TrackerView() {
  const hasLoaded = useTrackerStore((state) => state.hasLoaded);
  const activeCard = useTrackerStore((state) => state.activeCard);
  const completedCards = useTrackerStore((state) => state.completedCards);
  const setTrackerData = useTrackerStore((state) => state.setTrackerData);

  const didFetchRef = useRef(false);

  const refreshData = useCallback(async () => {
    const res = await getCustomerTrackerAction();
    if (!res.ok) {
      didFetchRef.current = false;
      toast.error(res.error);
      return;
    }
    setTrackerData(res.data);
  }, [setTrackerData]);

  useEffect(() => {
    if (!hasLoaded && !didFetchRef.current) {
      didFetchRef.current = true;
      void refreshData();
    }
  }, [hasLoaded, refreshData]);

  if (!hasLoaded) {
    return <TrackerSkeleton />;
  }

  const latestCompleted = completedCards[0];
  const latestPlan = latestCompleted
    ? getPlanConfig(latestCompleted.bonusCount)
    : null;

  return (
    <div className="flex flex-col gap-8">
      {activeCard ? (
        <StreakTracker
          targetCount={10}
          bonusCount={activeCard.bonusCount}
          validatedCount={activeCard.validatedCount}
          initialPendingCode={activeCard.pendingCode}
          onRefresh={refreshData}
        />
      ) : (
        <div className="flex flex-col gap-6">
          {latestCompleted && latestPlan && (
            <div className="flex flex-col gap-2 rounded-xl border border-emerald-600/25 bg-emerald-50 p-4 text-foreground dark:border-emerald-500/25 dark:bg-emerald-500/10">
              <div className="flex items-center gap-2">
                <Award
                  className="size-5 shrink-0 text-emerald-700 dark:text-emerald-300"
                  aria-hidden="true"
                />
                <p className="font-serif text-lg leading-snug font-medium">
                  Your {latestPlan.title} is complete
                </p>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Claim {latestPlan.rewardHeadline} at the counter, then pick a new
                card to keep your streak going.
              </p>
            </div>
          )}
          <PlanSelector
            heading={
              completedCards.length > 0 ? "Start a New Streak Card" : undefined
            }
            onPlanSelected={refreshData}
          />
        </div>
      )}

      {completedCards.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="font-serif text-xl leading-tight text-foreground">
            Streak Card History
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {completedCards.map((card) => {
              const plan = getPlanConfig(card.bonusCount);
              const visits = card.validatedCount;
              const visitSummary =
                card.bonusCount > 0
                  ? `${visits} visits + ${card.bonusCount} bonus`
                  : `${visits} visits`;
              const completedDate = card.completedAt
                ? new Date(card.completedAt).toLocaleDateString("en-US", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "Date unavailable";

              return (
                <Card key={card.id} className="gap-0">
                  <CardHeader className="gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="font-serif text-lg leading-snug">
                        {plan.title}
                      </CardTitle>
                      <Badge variant="secondary" className="shrink-0">
                        {plan.badge}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      {plan.rewardHeadline}
                    </p>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2">
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Check
                        className="size-4 shrink-0 text-emerald-700 dark:text-emerald-300"
                        aria-hidden="true"
                      />
                      <span className="tabular-nums">{visitSummary}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Completed {completedDate}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
