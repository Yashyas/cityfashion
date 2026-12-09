import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="relative min-h-dvh">
      <div className="fixed top-4 right-4 z-40">
        <ThemeToggle />
      </div>
      {children}
    </div>
  );
}

