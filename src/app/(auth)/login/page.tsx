import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { SHOP_CONFIG } from "@/config/shop";
import { getSession } from "@/lib/session";

// Auth gating needs the session on every request, so there is no static shell
// worth showing before this route renders.
export const instant = false;

export const metadata: Metadata = {
  title: `Sign in | ${SHOP_CONFIG.name}`,
};

export default async function LoginPage() {
  const session = await getSession();

  if (session) {
    redirect(session.user.role === "admin" ? "/admin/validate" : "/");
  }

  return <LoginForm />;
}
