"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  QrCode,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { changeAdminOwnPasswordAction } from "@/actions/admin.actions";
import { SHOP_CONFIG } from "@/config/shop";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/admin/validate", label: "Validate Code", icon: QrCode },
  { href: "/admin/customers", label: "Customers", icon: Users },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  function resetPasswordForm() {
    setCurrentPassword("");
    setNewPassword("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isChangingPassword || !currentPassword || newPassword.length < 6) {
      return;
    }

    setIsChangingPassword(true);
    try {
      const result = await changeAdminOwnPasswordAction({
        currentPassword,
        newPassword,
      });

      if (result.ok) {
        toast.success("Password updated");
        resetPasswordForm();
        setIsPasswordDialogOpen(false);
      } else {
        toast.error("Could not update password", { description: result.error });
      }
    } catch {
      toast.error("Could not update password", {
        description: "Please try again.",
      });
    } finally {
      setIsChangingPassword(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <ShieldCheck
            className="size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span className="truncate font-serif text-lg leading-none">
            {SHOP_CONFIG.name}
            <span className="text-muted-foreground"> · Counter</span>
          </span>
        </div>

        <div className="order-3 flex w-full items-center justify-between gap-2 sm:order-none sm:w-auto sm:justify-end">
          <nav
            aria-label="Admin sections"
            className="flex min-w-0 flex-1 gap-1 sm:flex-none"
          >
            {tabs.map((tab) => {
              const isActive = pathname === tab.href;
              const Icon = tab.icon;

              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-none",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              className="h-11 gap-2 px-2 sm:px-3"
              onClick={() => setIsPasswordDialogOpen(true)}
              aria-label="Change password"
            >
              <KeyRound aria-hidden="true" />
              <span className="hidden sm:inline">Change Password</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11"
              onClick={() => setIsLogoutDialogOpen(true)}
              disabled={isSigningOut}
              aria-label="Sign out"
            >
              <LogOut aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      <Dialog
        open={isPasswordDialogOpen}
        onOpenChange={(open) => {
          if (isChangingPassword) return;
          setIsPasswordDialogOpen(open);
          if (!open) resetPasswordForm();
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Change Your Password
            </DialogTitle>
            <DialogDescription>
              Update the password you use to sign in to the counter.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleChangePassword}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="current-password">Current password</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your current password"
                  className="h-12 pr-12"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    setShowCurrentPassword((visible) => !visible)
                  }
                  aria-label={
                    showCurrentPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-0.5 top-1/2 size-11 -translate-y-1/2"
                >
                  {showCurrentPassword ? (
                    <EyeOff aria-hidden="true" />
                  ) : (
                    <Eye aria-hidden="true" />
                  )}
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="new-admin-password">New password</Label>
              <div className="relative">
                <Input
                  id="new-admin-password"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  className="h-12 pr-12"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowNewPassword((visible) => !visible)}
                  aria-label={showNewPassword ? "Hide password" : "Show password"}
                  className="absolute right-0.5 top-1/2 size-11 -translate-y-1/2"
                >
                  {showNewPassword ? (
                    <EyeOff aria-hidden="true" />
                  ) : (
                    <Eye aria-hidden="true" />
                  )}
                </Button>
              </div>
            </div>

            <DialogFooter>
              <DialogClose
                render={
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11"
                    disabled={isChangingPassword}
                  />
                }
              >
                Cancel
              </DialogClose>
              <Button
                type="submit"
                className="h-11"
                disabled={
                  isChangingPassword ||
                  !currentPassword ||
                  newPassword.length < 6
                }
              >
                <KeyRound aria-hidden="true" />
                {isChangingPassword ? "Updating…" : "Update Password"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isLogoutDialogOpen}
        onOpenChange={(open) => {
          if (isSigningOut) return;
          setIsLogoutDialogOpen(open);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Sign out</DialogTitle>
            <DialogDescription>
              Are you sure you want to logout?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="h-11"
                  disabled={isSigningOut}
                />
              }
            >
              Cancel
            </DialogClose>
            <Button
              type="button"
              className="h-11"
              onClick={handleSignOut}
              disabled={isSigningOut}
            >
              <LogOut aria-hidden="true" />
              {isSigningOut ? "Signing out…" : "Yes, Logout"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
