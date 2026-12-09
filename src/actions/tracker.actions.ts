"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { generateCheckInCode } from "@/lib/code-generator";
import type { StreakPlanKey } from "@/config/shop";
import type {
  SerializedActiveCard,
  SerializedCompletedCard,
  SerializedCustomerProfile,
} from "@/stores/use-tracker-store";

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

const selectPlanSchema = z.enum(["classic", "bonus"]);

export async function selectPlanAction(
  planKey: StreakPlanKey
): Promise<ActionResult<{ id: string; targetCount: number; bonusCount: number; status: string }>> {
  const session = await getSession();
  if (!session || session.user.role !== "user") {
    return { ok: false, error: "Please sign in as a customer to pick a plan." };
  }

  const parsed = selectPlanSchema.safeParse(planKey);
  if (!parsed.success) {
    return { ok: false, error: "Invalid plan selection." };
  }

  const bonusCount = parsed.data === "bonus" ? 2 : 0;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const existingActive = await tx.streakCard.findFirst({
        where: { userId: session.user.id, status: "ACTIVE" },
        select: { id: true },
      });

      if (existingActive) {
        return {
          ok: false as const,
          error: "You already have an active streak card.",
        };
      }

      const card = await tx.streakCard.create({
        data: {
          userId: session.user.id,
          targetCount: 10,
          bonusCount,
          status: "ACTIVE",
        },
        select: {
          id: true,
          targetCount: true,
          bonusCount: true,
          status: true,
        },
      });

      return { ok: true as const, data: card };
    });

    if (result.ok) {
      revalidatePath("/");
      revalidatePath("/tracker");
    }
    return result;
  } catch {
    return { ok: false, error: "Could not create your streak plan. Please try again." };
  }
}

export async function generateCheckInCodeAction(): Promise<
  ActionResult<{ code: string; alreadyExisted: boolean }>
> {
  const session = await getSession();
  if (!session || session.user.role !== "user") {
    return { ok: false, error: "Please sign in as a customer to generate a code." };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const card = await tx.streakCard.findFirst({
        where: { userId: session.user.id, status: "ACTIVE" },
        include: {
          checkIns: {
            where: { status: "PENDING" },
            take: 1,
            orderBy: { createdAt: "desc" },
          },
        },
      });

      if (!card) {
        return { ok: false as const, error: "Please start an active streak plan first." };
      }

      if (card.checkIns.length > 0) {
        return {
          ok: true as const,
          data: { code: card.checkIns[0].code, alreadyExisted: true },
        };
      }

      for (let attempt = 0; attempt < 5; attempt++) {
        const code = generateCheckInCode();
        try {
          await tx.checkIn.create({
            data: {
              code,
              userId: session.user.id,
              cardId: card.id,
              status: "PENDING",
            },
          });
          return {
            ok: true as const,
            data: { code, alreadyExisted: false },
          };
        } catch (err) {
          if (
            err instanceof Prisma.PrismaClientKnownRequestError &&
            err.code === "P2002"
          ) {
            continue;
          }
          throw err;
        }
      }

      return {
        ok: false as const,
        error: "Could not generate a unique code. Please try again.",
      };
    });

    if (result.ok) {
      revalidatePath("/tracker");
      revalidatePath("/");
    }
    return result;
  } catch {
    return { ok: false, error: "Failed to generate check-in code." };
  }
}


export async function getCustomerTrackerAction(): Promise<
  ActionResult<{
    activeCard: SerializedActiveCard | null;
    completedCards: SerializedCompletedCard[];
  }>
> {
  const session = await getSession();
  if (!session || session.user.role !== "user") {
    return { ok: false, error: "Please sign in as a customer." };
  }

  try {
    const [activeCard, completedCards] = await Promise.all([
      prisma.streakCard.findFirst({
        where: { userId: session.user.id, status: "ACTIVE" },
        include: {
          checkIns: {
            where: { status: "PENDING" },
            take: 1,
            orderBy: { createdAt: "desc" },
          },
          _count: { select: { checkIns: { where: { status: "VALIDATED" } } } },
        },
      }),
      prisma.streakCard.findMany({
        where: { userId: session.user.id, status: "COMPLETED" },
        orderBy: { completedAt: "desc" },
        include: {
          _count: { select: { checkIns: { where: { status: "VALIDATED" } } } },
        },
      }),
    ]);

    return {
      ok: true,
      data: {
        activeCard: activeCard
          ? {
              id: activeCard.id,
              targetCount: activeCard.targetCount,
              bonusCount: activeCard.bonusCount,
              validatedCount: activeCard._count.checkIns,
              pendingCode: activeCard.checkIns[0]?.code ?? null,
            }
          : null,
        completedCards: completedCards.map((card) => ({
          id: card.id,
          targetCount: card.targetCount,
          bonusCount: card.bonusCount,
          validatedCount: card._count.checkIns,
          completedAt: card.completedAt ? card.completedAt.toISOString() : null,
        })),
      },
    };
  } catch {
    return { ok: false, error: "Could not load your streak tracker." };
  }
}


export async function getCustomerProfileAction(): Promise<
  ActionResult<SerializedCustomerProfile>
> {
  const session = await getSession();
  if (!session || session.user.role !== "user") {
    return { ok: false, error: "Please sign in as a customer." };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
        createdAt: true,
      },
    });

    if (!user) {
      return { ok: false, error: "Customer profile not found." };
    }

    return {
      ok: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        createdAt: user.createdAt.toISOString(),
      },
    };
  } catch {
    return { ok: false, error: "Could not load your profile." };
  }
}

const changeCustomerPasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z
    .string()
    .min(6, "New password must be at least 6 characters long."),
});

export async function changeCustomerPasswordAction(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<ActionResult<{ changed: boolean }>> {
  const session = await getSession();
  if (!session || session.user.role !== "user") {
    return { ok: false, error: "Please sign in as a customer." };
  }

  const parsed = changeCustomerPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid password input.",
    };
  }

  try {
    await auth.api.changePassword({
      body: {
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        revokeOtherSessions: false,
      },
      headers: await headers(),
    });
    return { ok: true, data: { changed: true } };
  } catch (err) {
    const message =
      err instanceof Error && err.message
        ? err.message
        : "Current password is incorrect or could not update password.";
    return { ok: false, error: message };
  }
}
