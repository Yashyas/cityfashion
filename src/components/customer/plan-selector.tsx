"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Award, RefreshCw, Sparkles } from "lucide-react";
import { selectPlanAction } from "@/actions/tracker.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { SHOP_CONFIG, type StreakPlanKey } from "@/config/shop";

const PLANS = [SHOP_CONFIG.plans.classic, SHOP_CONFIG.plans.bonus] as const;

interface PlanSelectorProps {
  heading?: string;
}

export function PlanSelector({
  heading = "Choose your 10-visit card",
}: PlanSelectorProps) {
  const router = useRouter();
  const [selectedKey, setSelectedKey] = useState<StreakPlanKey | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const plan = selectedKey === null ? null : SHOP_CONFIG.plans[selectedKey];

  async function handleConfirm() {
    if (selectedKey === null || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await selectPlanAction(selectedKey);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Your streak plan is ready.");
      setSelectedKey(null);
      router.refresh();
    } catch {
      toast.error("Could not save your plan. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-serif text-2xl leading-tight text-foreground">
          {heading}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Pick the 10-visit card that suits you. Every counter-validated visit
          brings you closer to your reward.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PLANS.map((item) => (
          <Card key={item.key} className="gap-0">
            <CardHeader className="gap-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2">
                  <Award
                    className="mt-0.5 size-5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <CardTitle className="font-serif text-lg leading-snug">
                    {item.title}
                  </CardTitle>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  {item.badge}
                </Badge>
              </div>
              <p className="flex items-start gap-1.5 text-sm font-medium text-foreground">
                <Sparkles
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>{item.rewardHeadline}</span>
              </p>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.rewardDetail}
              </p>
              <p className="flex items-start gap-1.5 rounded-md bg-primary/5 p-2.5 text-xs font-medium text-foreground">
                <Sparkles
                  className="mt-px size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>{item.milestoneHint}</span>
              </p>
              <Separator />
              <Button
                type="button"
                className="h-11 w-full"
                onClick={() => setSelectedKey(item.key)}
              >
                Select {item.key === "classic" ? "Classic" : "Express"} Card
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog
        open={selectedKey !== null}
        onOpenChange={(open) => {
          if (!open && !isSubmitting) setSelectedKey(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Confirm Your Streak Card
            </DialogTitle>
            <DialogDescription>
              You are choosing the{" "}
              <span className="font-medium text-foreground">{plan?.title}</span>.
              Your card is fixed once selected and cannot be changed later.
            </DialogDescription>
            {plan && plan.bonusCount > 0 && (
              <p className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                <Sparkles
                  className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300"
                  aria-hidden="true"
                />
                <span>
                  {plan.bonusCount} bonus stamps are prefilled, so only{" "}
                  <span className="font-semibold tabular-nums">
                    {plan.targetCount - plan.bonusCount}
                  </span>{" "}
                  validated visits are needed to complete this card.
                </span>
              </p>
            )}
          </DialogHeader>
          <DialogFooter>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="h-11"
                  disabled={isSubmitting}
                />
              }
            >
              Cancel
            </DialogClose>
            <Button
              type="button"
              className="h-11"
              onClick={handleConfirm}
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
              )}
              {isSubmitting ? "Confirming…" : "Confirm card"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
