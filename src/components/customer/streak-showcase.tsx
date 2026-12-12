"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { NavLink } from "@/components/ui/nav-link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SHOP_CONFIG } from "@/config/shop";

interface StreakShowcaseProps {
  isLoggedIn: boolean;
  userRole: "user" | "admin" | null;
  activeProgress: {
    bonusCount: number;
    validatedCount: number;
  } | null;
}

export function StreakShowcase({
  isLoggedIn,
  userRole,
  activeProgress,
}: StreakShowcaseProps) {
  const router = useRouter();
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [loadingPlanKey, setLoadingPlanKey] = useState<string | null>(null);
  const [isNavigating, startTransition] = useTransition();
  const targetRoute = userRole === "admin" ? "/admin/validate" : "/tracker";

  useEffect(() => {
    if (isLoggedIn) {
      router.prefetch(targetRoute);
    }
  }, [isLoggedIn, router, targetRoute]);

  const plans = [SHOP_CONFIG.plans.classic, SHOP_CONFIG.plans.bonus] as const;
  const actionLabel =
    activeProgress === null ? "Start This Streak" : "Continue My Streak";
  const progress =
    activeProgress === null
      ? null
      : activeProgress.bonusCount + activeProgress.validatedCount;

  function handleStart(planKey: string) {
    if (!isLoggedIn) {
      setIsSignInOpen(true);
      return;
    }

    setLoadingPlanKey(planKey);
    startTransition(() => {
      router.push(targetRoute);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {activeProgress !== null && progress !== null && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          Your card is at{" "}
          <span className="font-medium text-foreground tabular-nums">
            {progress} / {SHOP_CONFIG.plans.classic.targetCount}
          </span>{" "}
          visits — {activeProgress.validatedCount} validated visits and{" "}
          {activeProgress.bonusCount} bonus stamps.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {plans.map((plan) => (
          <Card key={plan.key} className="flex h-full flex-col gap-0">
            <CardHeader className="gap-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <CardTitle className="font-serif text-2xl leading-tight">
                  {plan.title}
                </CardTitle>
                <Badge variant="secondary" className="shrink-0">
                  {plan.badge}
                </Badge>
              </div>
              <p className="text-sm font-medium leading-relaxed text-foreground">
                {plan.rewardHeadline}
              </p>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-4">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {plan.rewardDetail}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {plan.milestoneHint}
              </p>
              <Button
                type="button"
                className="mt-auto h-11 w-full"
                onClick={() => handleStart(plan.key)}
                disabled={isNavigating}
              >
                {actionLabel}
                {isNavigating && loadingPlanKey === plan.key ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowRight className="size-4" aria-hidden="true" />
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isSignInOpen} onOpenChange={setIsSignInOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Sign in to start your streak
            </DialogTitle>
            <DialogDescription>
              A free customer account lets you track visits and generate counter
              codes. Sign in if you already have one, or create an account to
              start your card.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <NavLink
              href="/login"
              className={buttonVariants({
                variant: "outline",
                className: "h-11 w-full",
              })}
            >
              Sign In
            </NavLink>
            <NavLink
              href="/signup"
              className={buttonVariants({ className: "h-11 w-full" })}
            >
              Create Account
            </NavLink>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
