import {
  CustomerList,
  type CustomerStats,
  type SerializedCustomer,
} from "@/components/admin/customer-list";
import { getPlanConfig } from "@/config/shop";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/session";

// Auth and fresh customer data are read per request, so this segment blocks.
export const instant = false;

export default async function CustomersPage() {
  await requireAdminSession();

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
    pendingCodes: customers.filter((customer) => customer.activeCard?.pendingCode)
      .length,
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-3xl leading-tight tracking-tight">
          Customers
        </h1>
        <p className="text-sm text-muted-foreground">
          Look up a streak card or reset a customer password.
        </p>
      </div>
      <CustomerList customers={customers} stats={stats} />
    </section>
  );
}
