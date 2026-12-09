"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { Check, Clock, RefreshCw, Sparkles, Ticket } from "lucide-react";
import { generateCheckInCodeAction } from "@/actions/tracker.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getPlanConfig } from "@/config/shop";
import { cn } from "@/lib/utils";
import { useTrackerStore } from "@/stores/use-tracker-store";

interface StreakTrackerProps {
  targetCount: 10;
  bonusCount: number;
  validatedCount: number;
  initialPendingCode: string | null;
  onRefresh?: () => Promise<void> | void;
}

export function StreakTracker({
  targetCount,
  bonusCount,
  validatedCount,
  initialPendingCode,
  onRefresh,
}: StreakTrackerProps) {
  const pendingCode = useTrackerStore((state) => state.pendingCode);
  const setPendingCode = useTrackerStore((state) => state.setPendingCode);
  const isSubmitting = useTrackerStore((state) => state.isSubmitting);
  const setSubmitting = useTrackerStore((state) => state.setSubmitting);

  useEffect(() => {
    setPendingCode(initialPendingCode);
  }, [initialPendingCode, setPendingCode]);

  const plan = getPlanConfig(bonusCount);
  const slots = Array.from({ length: targetCount }, (_, index) => index + 1);
  const totalProgress = Math.min(targetCount, bonusCount + validatedCount);
  const remainingVisits = Math.max(0, targetCount - totalProgress);
  const progress = Math.round((totalProgress / targetCount) * 100);
  const hasBonus = bonusCount > 0;

  async function handleGenerate() {
    if (isSubmitting) return;

    setSubmitting(true);
    try {
      const result = await generateCheckInCodeAction();
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      setPendingCode(result.data.code);
      toast.success(
        result.data.alreadyExisted
          ? "Your check-in code is ready."
          : "Check-in code generated."
      );
      await onRefresh?.();
    } catch {
      toast.error("Could not generate a code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRefresh() {
    await onRefresh?.();
  }

  return (
    <section className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-2">
        <h1 className="flex items-center gap-2 font-serif text-2xl leading-tight text-foreground">
          <Ticket className="size-5 shrink-0 text-primary" aria-hidden="true" />
          My Streak Card
        </h1>
        <Badge variant="secondary" className="shrink-0">
          Active
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="gap-0 lg:col-span-7">
          <CardHeader className="gap-2">
            <CardTitle className="font-serif text-lg leading-snug">
              {plan.title}
            </CardTitle>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm text-muted-foreground">
                <span className="text-2xl font-semibold text-foreground tabular-nums">
                  {totalProgress} / {targetCount}
                </span>{" "}
                Stamps
              </p>
              <span className="text-xs font-medium text-primary tabular-nums">
                {progress}%
              </span>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Stamps collected"
              aria-valuemin={0}
              aria-valuemax={targetCount}
              aria-valuenow={totalProgress}
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </CardHeader>
          <CardContent className="mt-4 flex flex-col gap-3 pt-2">
            <div className="grid grid-cols-5 gap-2.5">
              {slots.map((slot) => {
                const isBonus = slot <= bonusCount;
                const isFilled =
                  !isBonus && slot <= bonusCount + validatedCount;
                const isPending =
                  !isBonus &&
                  !isFilled &&
                  pendingCode !== null &&
                  slot === bonusCount + validatedCount + 1;
                const isMilestone =
                  !hasBonus && (slot === 5 || slot === 10);

                return (
                  <div
                    key={slot}
                    title={
                      isBonus
                        ? "Bonus stamp — included with this card"
                        : isFilled
                          ? `Visit ${slot} validated`
                          : isPending
                            ? "Awaiting validation"
                            : `Visit ${slot}`
                    }
                    className={cn(
                      "flex aspect-square min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg border text-xs font-medium transition-colors",
                      isBonus
                        ? "border-amber-500/40 bg-amber-100 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
                        : isFilled
                          ? "border-emerald-700/20 bg-emerald-600 text-white"
                          : isPending
                            ? "border-dashed border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                            : "border-border bg-muted/60 text-muted-foreground",
                      isMilestone && "ring-1 ring-inset ring-primary/40"
                    )}
                  >
                    {isBonus ? (
                      <>
                        <Sparkles className="size-4" aria-hidden="true" />
                        <span className="text-[10px] leading-none font-medium">
                          Bonus
                        </span>
                      </>
                    ) : (
                      <>
                        {isFilled && (
                          <Check className="size-4" aria-hidden="true" />
                        )}
                        {isPending && (
                          <Clock className="size-4" aria-hidden="true" />
                        )}
                        <span className="tabular-nums leading-none">{slot}</span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {hasBonus ? (
              <p className="rounded-lg bg-secondary/60 px-3 py-2.5 text-xs font-medium leading-relaxed text-foreground">
                {bonusCount} bonus stamps prefilled · 10% off at 10th visit
                {remainingVisits > 0 && (
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    · {remainingVisits} visits left
                  </span>
                )}
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-lg bg-secondary/60 px-3 py-2.5 text-xs text-foreground">
                <span className="flex items-center gap-1.5 font-medium">
                  <Sparkles
                    className="size-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  Visit 5 · 5% Off
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <Sparkles
                    className="size-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  Visit 10 · 10% Off
                </span>
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              {pendingCode
                ? "One code can be stamped at a time. Generate your next code after this visit is validated."
                : "Stamps are added when the counter validates your visit code."}
            </p>
          </CardContent>
        </Card>

        <div className="lg:col-span-5">
          {pendingCode ? (
            <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
              <div className="flex items-center gap-2">
                <Clock
                  className="size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <h2 className="font-serif text-lg leading-snug">
                  Your check-in code
                </h2>
              </div>
              <p className="text-center font-mono text-3xl font-bold tracking-[0.25em] text-foreground sm:text-4xl">
                {pendingCode}
              </p>
              <p className="text-center text-sm text-muted-foreground">
                Show this code at the billing counter
              </p>
              <Separator />
              <p className="text-xs text-muted-foreground">
                Once this visit is validated, you can generate a new code for
                your next visit.
              </p>
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full"
                onClick={handleRefresh}
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Refresh Status
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
              <div className="flex items-center gap-2">
                <Sparkles
                  className="size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <h2 className="font-serif text-lg leading-snug">
                  Ready for your next visit?
                </h2>
              </div>
              <p className="text-sm text-muted-foreground">
                Generate a code before you head to the billing counter.
              </p>
              <Button
                type="button"
                className="h-12 w-full"
                onClick={handleGenerate}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Ticket className="size-4" aria-hidden="true" />
                )}
                {isSubmitting ? "Generating…" : "Generate Check-In Code"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
