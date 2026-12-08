import type { ReactNode } from "react";

import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdminSession } from "@/lib/session";

// Auth gating reads request data high in the tree, so this segment blocks.
export const instant = false;

export default async function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  await requireAdminSession();

  return (
    <>
      <AdminNav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </>
  );
}
