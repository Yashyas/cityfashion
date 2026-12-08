import { config } from "dotenv";

config({ path: ".env.local" });
config();

import { prisma } from "../src/lib/prisma";
import { auth } from "../src/lib/auth";

interface AdminSeed {
  name: string;
  email: string;
  password: string;
}

async function seedAdmin(admin: AdminSeed) {
  const existing = await prisma.user.findUnique({
    where: { email: admin.email },
    select: { id: true, role: true },
  });

  if (existing) {
    if (existing.role !== "admin") {
      await prisma.user.update({
        where: { id: existing.id },
        data: { role: "admin" },
      });
      console.log(`Updated existing user ${admin.email} to admin role.`);
    } else {
      console.log(`Admin ${admin.email} already exists, skipping.`);
    }
    return;
  }

  await auth.api.createUser({
    body: {
      name: admin.name,
      email: admin.email,
      password: admin.password,
      role: "admin",
    },
  });
  console.log(`Seeded admin account: ${admin.email}`);
}

async function main() {
  const admins: AdminSeed[] = [];

  if (process.env.ADMIN_1_EMAIL && process.env.ADMIN_1_PASSWORD) {
    admins.push({
      name: process.env.ADMIN_1_NAME || "Shop Owner",
      email: process.env.ADMIN_1_EMAIL,
      password: process.env.ADMIN_1_PASSWORD,
    });
  }

  if (process.env.ADMIN_2_EMAIL && process.env.ADMIN_2_PASSWORD) {
    admins.push({
      name: process.env.ADMIN_2_NAME || "Counter Staff",
      email: process.env.ADMIN_2_EMAIL,
      password: process.env.ADMIN_2_PASSWORD,
    });
  }

  if (admins.length === 0) {
    console.warn("No ADMIN_* environment variables found. Nothing to seed.");
    return;
  }

  for (const admin of admins) {
    await seedAdmin(admin);
  }
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

