import Link from "next/link";
import {
  ArrowRight,
  Award,
  Clock,
  MapPin,
  Sparkles,
  Ticket,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SHOP_CONFIG } from "@/config/shop";
import { prisma } from "@/lib/prisma";
import { requireCustomerSession } from "@/lib/session";

export const instant = false;

const REWARD_PLANS = [SHOP_CONFIG.plans[10], SHOP_CONFIG.plans[15]] as const;

export default async function CustomerHomePage() {
  const session = await requireCustomerSession();

  const [card, completedCount] = await Promise.all([
    prisma.streakCard.findFirst({
      where: { userId: session.user.id, status: "ACTIVE" },
      include: {
        checkIns: {
          where: { status: "PENDING" },
          take: 1,
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: { checkIns: { where: { status: "VALIDATED" } } },
        },
      },
    }),
    prisma.streakCard.count({
      where: { userId: session.user.id, status: "COMPLETED" },
    }),
  ]);

  const activeProgress = card
    ? Math.min(card.targetCount, card.bonusCount + card._count.checkIns)
    : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <Card className="gap-0">
            <CardHeader className="gap-2">
              <h1 className="font-serif text-2xl leading-tight text-foreground">
                {SHOP_CONFIG.name}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {SHOP_CONFIG.description}
              </p>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Separator />
              <p className="flex items-start gap-2 text-sm text-foreground">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                {SHOP_CONFIG.address}
              </p>
              <p className="flex items-start gap-2 text-sm text-foreground">
                <Clock
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                {SHOP_CONFIG.hours}
              </p>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-2 rounded-xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Ticket
                  className="size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <p className="text-base font-medium text-foreground">
                  {!card ? (
                    "Choose your streak plan to start"
                  ) : (
                    <>
                      <span className="tabular-nums">
                        {activeProgress} / {card.targetCount}
                      </span>{" "}
                      Stamps Collected
                    </>
                  )}
                </p>
              </div>
              {card && (
                <Badge variant="secondary" className="shrink-0">
                  Active
                </Badge>
              )}
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {!card
                ? completedCount > 0
                  ? `You have completed ${completedCount} ${completedCount === 1 ? "card" : "cards"}. Pick a new plan to start another streak.`
                  : "Pick a plan on your tracker page, then generate a code for your next visit."
                : card.checkIns[0]
                  ? "Your code is waiting to be stamped at the counter."
                  : "Generate a code at the counter after your next purchase."}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <h2 className="font-serif text-xl leading-tight text-foreground">
            Rewards to unlock
          </h2>
          {REWARD_PLANS.map((plan) => (
            <Card key={plan.targetCount} className="gap-0">
              <CardHeader className="gap-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2">
                    <Award
                      className="mt-0.5 size-5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <CardTitle className="font-serif text-lg leading-snug">
                      {plan.title}
                    </CardTitle>
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {plan.badge}
                  </Badge>
                </div>
                <p className="flex items-start gap-1.5 text-sm font-medium text-foreground">
                  <Sparkles
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{plan.rewardHeadline}</span>
                </p>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {plan.rewardDetail}
                </p>
                <p className="flex items-start gap-1.5 rounded-md bg-primary/5 p-2.5 text-xs font-medium text-foreground">
                  <Sparkles
                    className="mt-px size-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{plan.milestoneHint}</span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Button
        render={<Link href="/tracker" />}
        className="h-12 w-full text-sm font-medium"
      >
        {!card && completedCount > 0
          ? "Start a New Streak Card"
          : "Open My Streak Card"}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
