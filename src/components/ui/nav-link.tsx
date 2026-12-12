"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

function TopProgressBar() {
  const { pending } = useLinkStatus();
  if (!pending || typeof document === "undefined") return null;

  return createPortal(
    <span
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-primary/15"
    >
      <span className="block h-full w-1/3 animate-[nav-progress_0.9s_ease-in-out_infinite] bg-primary" />
    </span>,
    document.body
  );
}

export function NavLink({
  href,
  onClick,
  className,
  children,
  ...props
}: ComponentProps<typeof Link>) {
  const pathname = usePathname();
  const hrefString = typeof href === "string" ? href : href.pathname ?? "";
  const isHashLink = hrefString.startsWith("#");
  const isCurrentRoute = !isHashLink && hrefString === pathname;

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented) return;

    if (isCurrentRoute) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={cn(
        "touch-manipulation transition-all duration-150 active:scale-[0.985] active:opacity-80",
        className
      )}
      {...props}
    >
      <TopProgressBar />
      {children}
    </Link>
  );
}
