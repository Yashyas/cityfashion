"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { generateCheckInCode } from "@/lib/code-generator";

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

const selectPlanSchema = z.union([z.literal(10), z.literal(15)]);

export async function selectPlanAction(
  targetCount: 10 | 15
): Promise<ActionResult<{ id: string; targetCount: number; bonusCount: number; status: string }>> {
  const session = await getSession();
  if (!session || session.user.role !== "user") {
    return { ok: false, error: "Please sign in as a customer to pick a plan." };
  }

  const parsed = selectPlanSchema.safeParse(targetCount);
  if (!parsed.success) {
    return { ok: false, error: "Invalid plan selection. Choose 10 or 15 visits." };
  }

  const bonusCount = parsed.data === 15 ? 2 : 0;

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
          targetCount: parsed.data,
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
