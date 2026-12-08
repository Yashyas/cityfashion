import { Award, Check } from "lucide-react";
import { PlanSelector } from "@/components/customer/plan-selector";
import { StreakTracker } from "@/components/customer/streak-tracker";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPlanConfig } from "@/config/shop";
import { prisma } from "@/lib/prisma";
import { requireCustomerSession } from "@/lib/session";

export const instant = false;

export default async function TrackerPage() {
  const session = await requireCustomerSession();

  const [activeCard, completedCards] = await Promise.all([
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
    prisma.streakCard.findMany({
      where: { userId: session.user.id, status: "COMPLETED" },
      orderBy: { completedAt: "desc" },
      include: {
        _count: {
          select: { checkIns: { where: { status: "VALIDATED" } } },
        },
      },
    }),
  ]);

  const latestCompleted = completedCards[0];
  const latestPlan = latestCompleted
    ? getPlanConfig(latestCompleted.bonusCount)
    : null;
  const activePlan = activeCard ? getPlanConfig(activeCard.bonusCount) : null;

  return (
    <div className="flex flex-col gap-8">
      {activeCard && activePlan ? (
        <StreakTracker
          targetCount={activePlan.targetCount}
          bonusCount={activeCard.bonusCount}
          validatedCount={activeCard._count.checkIns}
          initialPendingCode={activeCard.checkIns[0]?.code ?? null}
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
          <PlanSelector heading="Start a New Streak Card" />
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
              const visits = card._count.checkIns;
              const visitSummary =
                card.bonusCount > 0
                  ? `${visits} visits + ${card.bonusCount} bonus`
                  : `${visits} visits`;
              const completedDate = card.completedAt
                ? card.completedAt.toLocaleDateString("en-US", {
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
