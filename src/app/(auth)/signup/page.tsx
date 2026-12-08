import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SignupForm } from "@/components/auth/signup-form";
import { SHOP_CONFIG } from "@/config/shop";
import { getSession } from "@/lib/session";

// Auth gating needs the session on every request, so there is no static shell
// worth showing before this route renders.
export const instant = false;

export const metadata: Metadata = {
  title: `Create an account | ${SHOP_CONFIG.name}`,
};

export default async function SignupPage() {
  const session = await getSession();

  if (session) {
    redirect(session.user.role === "admin" ? "/admin/validate" : "/");
  }

  return <SignupForm />;
}
