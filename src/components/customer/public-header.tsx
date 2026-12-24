"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogoutConfirmDialog } from "@/components/logout-confirm-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { NavLink } from "@/components/ui/nav-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { SHOP_CONFIG } from "@/config/shop";
import { authClient } from "@/lib/auth-client";
import { useTrackerStore } from "@/stores/use-tracker-store";

interface PublicHeaderProps {
  userRole: "user" | "admin" | null;
  userName: string | null;
}

const NAV_ITEMS = [
  { href: "#about", label: "About" },
  { href: "#collections", label: "Collections" },
  { href: "#streaks", label: "Streak Cards" },
  { href: "#visit", label: "Visit Us" },
] as const;

export function PublicHeader({ userRole, userName }: PublicHeaderProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
      useTrackerStore.getState().reset();
      setIsLogoutDialogOpen(false);
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <NavLink
          href="/"
          className="flex h-11 items-center gap-2.5 font-serif text-xl sm:text-2xl leading-none text-foreground"
        >
          <Image
            src="/icons/icon-192x192.png"
            alt=""
            width={28}
            height={28}
            className="size-7 shrink-0 rounded-[6px]"
          />
          <span>{SHOP_CONFIG.name}</span>
        </NavLink>

        <nav
          aria-label="Main"
          className="hidden md:flex items-center gap-6 text-sm text-muted-foreground"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex h-11 items-center rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          {userRole === "admin" && (
            <NavLink
              href="/admin/validate"
              className={buttonVariants({
                variant: "outline",
                className: "h-11 px-3 sm:px-4",
              })}
            >
              Counter Admin
            </NavLink>
          )}

          {userRole === "user" && (
            <>
              <NavLink
                href="/tracker"
                title={userName ? `Signed in as ${userName}` : undefined}
                className={buttonVariants({ className: "h-11 px-3 sm:px-4" })}
              >
                My Tracker
              </NavLink>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsLogoutDialogOpen(true)}
                disabled={isSigningOut}
                className="h-11 px-3 text-sm text-muted-foreground hover:text-foreground sm:px-4"
              >
                Sign Out
              </Button>
            </>
          )}

          {userRole === null && (
            <>
              <NavLink
                href="/login"
                className={buttonVariants({
                  variant: "ghost",
                  className:
                    "h-11 px-3 text-sm text-muted-foreground hover:text-foreground sm:px-4",
                })}
              >
                Sign In
              </NavLink>
              <NavLink
                href="/signup"
                className={buttonVariants({ className: "h-11 px-3 sm:px-4" })}
              >
                Sign Up
              </NavLink>
            </>
          )}
        </div>
      </div>

      <LogoutConfirmDialog
        open={isLogoutDialogOpen}
        onOpenChange={setIsLogoutDialogOpen}
        onConfirm={handleSignOut}
        isSigningOut={isSigningOut}
      />
    </header>
  );
}
