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
  tagline: "Everyday Readymade Menswear & In-Store Rewards",
  description:
    "Curated readymade shirts, denim, knitwear, and trousers in Charkhi Dadri. Visit the store, collect a counter stamp on every purchase, and unlock instant in-store discounts.",
  about: {
    headline: "Built for everyday fit, ready to wear off the rack.",
    body: "City Fashion has served Charkhi Dadri shoppers with breathable cottons, durable denim, and sharp seasonal readymade styles. Every piece is stocked for real-world comfort across a full range of sizes so you leave with the right fit.",
    highlights: [
      "Full size range across readymade trousers, shirts, denim, and blazers",
      "Fresh seasonal drops across casual linen, workwear formals, and knitwear",
      "Counter-validated digital streak card with instant bill discounts",
    ],
  },
  address: "Near Lavish Library, Bhagat Singh Market, Opp Bus Stand",
  city: "Charkhi Dadri",
  hours: "Open daily, 10:30 AM – 9:00 PM",
  phone: "+91 83960 04077",
  phoneHref: "tel:+918396004077",
  whatsappDigits: "918396004077",
  email: "hello@cityfashion.store",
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
