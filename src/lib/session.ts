import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireCustomerSession() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (session.user.role === "admin") {
    redirect("/admin/validate");
  }
  return session;
}

export async function requireAdminSession() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (session.user.role !== "admin") {
    redirect("/");
  }
  return session;
}

