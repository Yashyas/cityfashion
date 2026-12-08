export type StreakPlanKey = "classic" | "bonus";

export interface StreakPlanConfig {
  key: StreakPlanKey;
  targetCount: 10;
  bonusCount: 0 | 2;
  title: string;
  badge: string;
  rewardHeadline: string;
  rewardDetail: string;
  milestoneHint: string;
}

export const SHOP_CONFIG = {
  name: "City Fashion",
  tagline: "Everyday Menswear, Tailoring & In-Store Rewards",
  description:
    "Curated shirts, denim, knitwear, and tailored trousers on MG Road. Visit the store, collect a counter stamp on every purchase, and unlock instant in-store discounts.",
  address: "MG Road, Commercial District",
  hours: "Open daily, 10:30 AM – 9:00 PM",
  counterNote:
    "Show your 6-character code at the billing counter after your purchase to stamp your card.",
  plans: {
    classic: {
      key: "classic",
      targetCount: 10,
      bonusCount: 0,
      title: "10-Visit Classic Card",
      badge: "5% + 10% Milestones",
      rewardHeadline: "5% Off on 5th Visit · 10% Off on 10th Visit",
      rewardDetail:
        "Earn 5% off your bill after your 5th validated visit, and unlock 10% off your bill when you complete all 10 visits.",
      milestoneHint: "0 prefilled · 5% at visit 5, 10% at visit 10",
    },
    bonus: {
      key: "bonus",
      targetCount: 10,
      bonusCount: 2,
      title: "10-Visit Express Card",
      badge: "2 Bonus Prefilled",
      rewardHeadline: "10% Off on 10th Visit",
      rewardDetail:
        "Starts with 2 bonus stamps prefilled — complete just 8 validated visits to reach 10 and unlock 10% off your 10th-visit bill.",
      milestoneHint: "2 stamps prefilled · Only 8 visits needed",
    },
  } satisfies Record<StreakPlanKey, StreakPlanConfig>,
} as const;

export function getPlanConfig(bonusCount: number): StreakPlanConfig {
  return bonusCount >= 2 ? SHOP_CONFIG.plans.bonus : SHOP_CONFIG.plans.classic;
}
