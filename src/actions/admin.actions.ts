"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getPlanConfig } from "@/config/shop";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { CHECKIN_CODE_REGEX, normalizeCode } from "@/lib/code-generator";
import type {
  CustomerStats,
  HistoryDateFilter,
  SerializedCustomer,
  SerializedValidationHistoryItem,
} from "@/stores/use-admin-store";

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

const validateCodeSchema = z
  .string()
  .transform((val) => normalizeCode(val))
  .refine((val) => CHECKIN_CODE_REGEX.test(val), {
    message: "Enter a valid 6-character check-in code.",
  });

export async function validateCodeAction(rawCode: string): Promise<
  ActionResult<{
    code: string;
    customerName: string;
    customerEmail: string;
    validatedCount: number;
    targetCount: number;
    isCompleted: boolean;
  }>
> {
  const session = await getSession();
  if (!session || session.user.role !== "admin") {
    return { ok: false, error: "Unauthorized. Admin access required." };
  }

  const parsed = validateCodeSchema.safeParse(rawCode);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid check-in code.",
    };
  }

  const code = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const checkIn = await tx.checkIn.findUnique({
        where: { code },
        include: {
          user: { select: { id: true, name: true, email: true } },
          card: true,
        },
      });

      if (!checkIn) {
        return { ok: false as const, error: "Check-in code not found." };
      }

      if (checkIn.status === "VALIDATED") {
        return {
          ok: false as const,
          error: "This code has already been validated.",
        };
      }

      if (checkIn.card.status === "COMPLETED") {
        return {
          ok: false as const,
          error: "This customer's card is already completed.",
        };
      }

      const updated = await tx.checkIn.updateMany({
        where: { code, status: "PENDING" },
        data: { status: "VALIDATED", validatedAt: new Date() },
      });

      if (updated.count !== 1) {
        return { ok: false as const, error: "Code was already validated." };
      }

      const actualValidated = await tx.checkIn.count({
        where: { cardId: checkIn.cardId, status: "VALIDATED" },
      });

      const totalProgress = Math.min(
        checkIn.card.targetCount,
        checkIn.card.bonusCount + actualValidated
      );
      const isCompleted = totalProgress >= checkIn.card.targetCount;

      if (isCompleted) {
        await tx.streakCard.update({
          where: { id: checkIn.cardId },
          data: { status: "COMPLETED", completedAt: new Date() },
        });
      }

      return {
        ok: true as const,
        data: {
          code,
          customerName: checkIn.user.name,
          customerEmail: checkIn.user.email,
          validatedCount: totalProgress,
          targetCount: checkIn.card.targetCount,
          isCompleted,
        },
      };
    });

    if (result.ok) {
      revalidatePath("/admin/customers");
      revalidatePath("/tracker");
      revalidatePath("/");
    }

    return result;
  } catch {
    return { ok: false, error: "Failed to validate code. Please try again." };
  }
}

const resetPasswordSchema = z.object({
  userId: z.string().min(1, "Customer ID is required."),
  newPassword: z
    .string()
    .min(6, "Password must be at least 6 characters long."),
});

export async function adminResetPasswordAction(input: {
  userId: string;
  newPassword: string;
}): Promise<ActionResult<{ userId: string }>> {
  const session = await getSession();
  if (!session || session.user.role !== "admin") {
    return { ok: false, error: "Unauthorized. Admin access required." };
  }

  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input.",
    };
  }

  const targetUser = await prisma.user.findUnique({
    where: { id: parsed.data.userId },
    select: { id: true, role: true },
  });

  if (!targetUser || targetUser.role !== "user") {
    return { ok: false, error: "Customer account not found." };
  }

  try {
    const reqHeaders = await headers();
    await auth.api.setUserPassword({
      body: {
        userId: parsed.data.userId,
        newPassword: parsed.data.newPassword,
      },
      headers: reqHeaders,
    });

    await auth.api.revokeUserSessions({
      body: {
        userId: parsed.data.userId,
      },
      headers: reqHeaders,
    });

    return { ok: true, data: { userId: parsed.data.userId } };
  } catch {
    return {
      ok: false,
      error: "Could not reset password. Please try again.",
    };
  }
}

const changeOwnPasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z
    .string()
    .min(6, "New password must be at least 6 characters long."),
});

export async function changeAdminOwnPasswordAction(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<ActionResult<{ changed: boolean }>> {
  const session = await getSession();
  if (!session || session.user.role !== "admin") {
    return { ok: false, error: "Unauthorized. Admin access required." };
  }

  const parsed = changeOwnPasswordSchema.safeParse(input);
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
        revokeOtherSessions: true,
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


export async function getAdminCustomersAction(): Promise<
  ActionResult<{ customers: SerializedCustomer[]; stats: CustomerStats }>
> {
  const session = await getSession();
  if (!session || session.user.role !== "admin") {
    return { ok: false, error: "Unauthorized. Admin access required." };
  }

  try {
    const users = await prisma.user.findMany({
      where: { role: "user" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
        createdAt: true,
        streakCards: {
          orderBy: { createdAt: "desc" },
          select: {
            targetCount: true,
            bonusCount: true,
            status: true,
            checkIns: { select: { code: true, status: true } },
          },
        },
      },
    });

    const customers: SerializedCustomer[] = users.map((user) => {
      const activeCard = user.streakCards.find(
        (card) => card.status === "ACTIVE"
      );

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        createdAt: user.createdAt.toISOString(),
        completedCardsCount: user.streakCards.filter(
          (card) => card.status === "COMPLETED"
        ).length,
        activeCard: activeCard
          ? {
              targetCount: getPlanConfig(activeCard.bonusCount).targetCount,
              bonusCount: activeCard.bonusCount,
              validatedCount:
                activeCard.bonusCount +
                activeCard.checkIns.filter(
                  (checkIn) => checkIn.status === "VALIDATED"
                ).length,
              pendingCode:
                activeCard.checkIns.find(
                  (checkIn) => checkIn.status === "PENDING"
                )?.code ?? null,
            }
          : null,
      };
    });

    const totalValidatedVisits = users.reduce(
      (sum, user) =>
        sum +
        user.streakCards.reduce(
          (cardSum, card) =>
            cardSum +
            card.checkIns.filter((checkIn) => checkIn.status === "VALIDATED")
              .length,
          0
        ),
      0
    );

    const stats: CustomerStats = {
      totalCustomers: customers.length,
      customersWithPhone: customers.filter((customer) =>
        Boolean(customer.phoneNumber)
      ).length,
      activeStreaks: customers.filter((customer) => customer.activeCard !== null)
        .length,
      classicCount: customers.filter(
        (customer) => customer.activeCard?.bonusCount === 0
      ).length,
      bonusCount: customers.filter(
        (customer) => (customer.activeCard?.bonusCount ?? 0) >= 2
      ).length,
      completedStreaks: customers.reduce(
        (sum, customer) => sum + customer.completedCardsCount,
        0
      ),
      totalValidatedVisits,
      pendingCodes: customers.filter(
        (customer) => customer.activeCard?.pendingCode
      ).length,
    };

    return { ok: true, data: { customers, stats } };
  } catch {
    return { ok: false, error: "Could not load customers." };
  }
}


const historyInputSchema = z.object({
  cursor: z.string().nullish(),
  search: z.string().optional(),
  dateFilter: z.enum(["ALL", "TODAY", "LAST_7_DAYS"]).optional(),
  limit: z.number().int().min(1).max(50).optional(),
});

export async function getValidationHistoryAction(input?: {
  cursor?: string | null;
  search?: string;
  dateFilter?: HistoryDateFilter;
  limit?: number;
}): Promise<
  ActionResult<{
    items: SerializedValidationHistoryItem[];
    hasMore: boolean;
    nextCursor: string | null;
  }>
> {
  const session = await getSession();
  if (!session || session.user.role !== "admin") {
    return { ok: false, error: "Unauthorized. Admin access required." };
  }

  const parsed = historyInputSchema.safeParse(input ?? {});
  if (!parsed.success) {
    return { ok: false, error: "Invalid history query." };
  }

  const limit = parsed.data.limit ?? 20;
  const search = parsed.data.search?.trim() ?? "";
  const dateFilter = parsed.data.dateFilter ?? "ALL";

  let validatedAfter: Date | undefined;
  if (dateFilter === "TODAY") {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    validatedAfter = startOfToday;
  } else if (dateFilter === "LAST_7_DAYS") {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);
    validatedAfter = sevenDaysAgo;
  }

  try {
    const rows = await prisma.checkIn.findMany({
      where: {
        status: "VALIDATED",
        validatedAt: validatedAfter ? { gte: validatedAfter } : { not: null },
        ...(search
          ? {
              OR: [
                { code: { contains: search.toUpperCase(), mode: "insensitive" } },
                { user: { name: { contains: search, mode: "insensitive" } } },
                { user: { email: { contains: search, mode: "insensitive" } } },
                {
                  user: {
                    phoneNumber: { contains: search, mode: "insensitive" },
                  },
                },
              ],
            }
          : {}),
      },
      orderBy: [{ validatedAt: "desc" }, { code: "desc" }],
      take: limit + 1,
      ...(parsed.data.cursor
        ? { cursor: { code: parsed.data.cursor }, skip: 1 }
        : {}),
      select: {
        code: true,
        validatedAt: true,
        user: {
          select: {
            name: true,
            email: true,
            phoneNumber: true,
          },
        },
        card: {
          select: {
            bonusCount: true,
            targetCount: true,
            status: true,
          },
        },
      },
    });

    const hasMore = rows.length > limit;
    const pageRows = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore ? pageRows[pageRows.length - 1]?.code ?? null : null;

    const items: SerializedValidationHistoryItem[] = pageRows.map((row) => ({
      code: row.code,
      validatedAt: (row.validatedAt ?? new Date()).toISOString(),
      customerName: row.user.name,
      customerEmail: row.user.email,
      customerPhone: row.user.phoneNumber,
      bonusCount: row.card.bonusCount,
      targetCount: row.card.targetCount,
      cardStatus: row.card.status,
    }));

    return { ok: true, data: { items, hasMore, nextCursor } };
  } catch {
    return { ok: false, error: "Could not load validation history." };
  }
}
