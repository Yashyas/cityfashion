export interface StreakPlanConfig {
  targetCount: 10 | 15;
  bonusCount: number;
  title: string;
  badge: string;
  rewardHeadline: string;
  rewardDetail: string;
  milestoneHint: string;
}

export const SHOP_CONFIG = {
  name: "City Fashion",
  tagline: "In-Store Visit & Streak Card",
  description:
    "Everyday tailoring, seasonal menswear, and curated essentials. Collect a counter stamp on every visit and unlock an in-store reward when your card is full.",
  address: "MG Road, Commercial District",
  hours: "Open daily, 10:30 AM – 9:00 PM",
  counterNote:
    "Show your 6-character code at the billing counter after your purchase to stamp your card.",
  plans: {
    10: {
      targetCount: 10,
      bonusCount: 0,
      title: "10-Visit Classic Card",
      badge: "Faster Reward",
      rewardHeadline: "Flat 15% Off Next Purchase",
      rewardDetail:
        "Complete 10 counter-validated visits to unlock 15% off your entire bill on your reward redemption.",
      milestoneHint: "Ideal for regular monthly shoppers",
    },
    15: {
      targetCount: 15,
      bonusCount: 2,
      title: "15-Visit Wardrobe Card",
      badge: "2 Bonus Stamps",
      rewardHeadline: "Flat 25% Off + Priority Tailoring",
      rewardDetail:
        "Starts with 2 bonus stamps prefilled — complete just 13 visits to reach 15 and unlock 25% off one full order plus express alterations.",
      milestoneHint: "2 stamps prefilled · Only 13 visits needed",
    },
  } satisfies Record<10 | 15, StreakPlanConfig>,
} as const;
