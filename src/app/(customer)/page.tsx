import Link from "next/link";
import {
  ArrowRight,
  Award,
  Clock,
  MapPin,
  Sparkles,
  Ticket,
} from "lucide-react";
import { StoreCatalog } from "@/components/customer/store-catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SHOP_CONFIG } from "@/config/shop";
import { prisma } from "@/lib/prisma";
import { requireCustomerSession } from "@/lib/session";

export const instant = false;

const REWARD_PLANS = [SHOP_CONFIG.plans.classic, SHOP_CONFIG.plans.bonus] as const;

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
    <div className="flex flex-col gap-12 sm:gap-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <h1 className="font-serif text-4xl leading-[1.1] tracking-tight text-foreground sm:text-5xl">
            {SHOP_CONFIG.name}
          </h1>
          <p className="text-lg leading-snug text-foreground sm:text-xl">
            {SHOP_CONFIG.tagline}
          </p>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {SHOP_CONFIG.description}
          </p>

          <div className="flex flex-col gap-1.5 text-sm text-foreground">
            <p className="flex items-start gap-2">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{SHOP_CONFIG.address}</span>
            </p>
            <p className="flex items-start gap-2">
              <Clock
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{SHOP_CONFIG.hours}</span>
            </p>
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-secondary/50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Ticket
                className="size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-foreground">
                {card ? (
                  <>
                    <span className="text-base tabular-nums">
                      {activeProgress} / {card.targetCount}
                    </span>{" "}
                    stamps collected
                  </>
                ) : (
                  "Choose your 10-visit card"
                )}
              </p>
            </div>
            {card && (
              <Badge variant="secondary" className="w-fit shrink-0">
                Active
              </Badge>
            )}
          </div>

          <Button
            render={<Link href="/tracker" />}
            className="h-12 w-full text-sm font-medium sm:w-fit"
          >
            {!card && completedCount > 0
              ? "Start a New Streak Card"
              : "Open My Streak Card"}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="lg:col-span-5">
          <img
            src="/images/boutique-hero.png"
            alt="City Fashion boutique interior"
            className="w-full h-64 sm:h-80 object-cover rounded-xl border border-border/80"
          />
        </div>
      </section>

      <StoreCatalog />

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl leading-tight text-foreground">
          Rewards
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Both cards run for 10 visits. Pick the one that fits how you shop,
          then collect a counter stamp on every purchase. {SHOP_CONFIG.counterNote}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {REWARD_PLANS.map((plan) => (
            <Card key={plan.key} className="gap-0">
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

        <Button
          render={<Link href="/tracker" />}
          className="h-12 w-full text-sm font-medium sm:w-fit"
        >
          Open My Streak Card
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </section>
    </div>
  );
}
