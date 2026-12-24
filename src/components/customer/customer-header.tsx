"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { LogoutConfirmDialog } from "@/components/logout-confirm-dialog";
import { Button } from "@/components/ui/button";
import { NavLink } from "@/components/ui/nav-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { SHOP_CONFIG } from "@/config/shop";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { useTrackerStore } from "@/stores/use-tracker-store";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/tracker", label: "Tracker" },
  { href: "/profile", label: "Profile" },
] as const;

export function CustomerHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
      useTrackerStore.getState().reset();
      setIsLogoutDialogOpen(false);
      router.replace("/");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-1.5 px-3 sm:gap-2 sm:px-6 lg:px-8">
        <NavLink
          href="/"
          className="flex h-11 min-w-0 shrink items-center gap-2 font-serif text-base leading-none text-foreground sm:text-xl"
        >
          <Image
            src="/icons/icon-192x192.png"
            alt=""
            width={26}
            height={26}
            className="size-6 shrink-0 rounded-[5px] sm:size-7 sm:rounded-[6px]"
          />
          <span className="block truncate">{SHOP_CONFIG.name}</span>
        </NavLink>

        <nav
          aria-label="Main"
          className="flex shrink-0 items-center gap-0.5 sm:ml-auto sm:gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <NavLink
                key={item.href}
                href={item.href}
                prefetch={true}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center rounded-md px-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:px-3 sm:text-sm",
                  isActive
                    ? "text-primary underline decoration-2 underline-offset-4"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
          <ThemeToggle />
          <Button
            type="button"
            variant="ghost"
            onClick={() => setIsLogoutDialogOpen(true)}
            disabled={isSigningOut}
            aria-label="Sign out"
            className="h-11 shrink-0 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground sm:px-3 sm:text-sm"
          >
            <LogOut className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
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
