"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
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

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
      useTrackerStore.getState().reset();
      router.push("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2 sm:h-14 sm:flex-nowrap sm:gap-2 sm:px-6 sm:py-0 lg:px-8">
        <Link
          href="/"
          className="flex h-11 min-w-0 basis-full items-center font-serif text-xl leading-none text-foreground sm:basis-auto"
        >
          <span className="block truncate">{SHOP_CONFIG.name}</span>
        </Link>

        <nav
          aria-label="Main"
          className="flex shrink-0 items-center gap-1 sm:ml-auto sm:gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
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
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:ml-0 sm:gap-2">
          <ThemeToggle />
          <Button
            type="button"
            variant="ghost"
            onClick={handleSignOut}
            disabled={isSigningOut}
            aria-label="Sign out"
            className="h-11 shrink-0 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground sm:px-3 sm:text-sm"
          >
            <LogOut className="size-4" aria-hidden="true" />
            <span className="hidden min-[360px]:inline">Sign out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
