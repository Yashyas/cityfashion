"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Eye,
  EyeOff,
  History,
  KeyRound,
  LogOut,
  QrCode,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { changeAdminOwnPasswordAction } from "@/actions/admin.actions";
import { SHOP_CONFIG } from "@/config/shop";
import { LogoutConfirmDialog } from "@/components/logout-confirm-dialog";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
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
  { href: "/admin/history", label: "History", icon: History },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const passwordsMismatch =
    confirmNewPassword.length > 0 && newPassword !== confirmNewPassword;

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
      setIsLogoutDialogOpen(false);
      router.replace("/");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  function resetPasswordForm() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmNewPassword(false);
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      isChangingPassword ||
      !currentPassword ||
      newPassword.length < 6 ||
      newPassword !== confirmNewPassword
    ) {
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
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-6 md:flex-nowrap lg:px-8">
        <div className="order-1 flex min-w-0 items-center gap-2">
          <ShieldCheck
            className="size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span className="truncate font-serif text-lg leading-none">
            {SHOP_CONFIG.name}
            <span className="text-muted-foreground"> · Counter</span>
          </span>
        </div>

        <nav
          aria-label="Admin sections"
          className="order-3 grid w-full grid-cols-3 gap-1.5 border-t border-border/60 pt-2 md:order-2 md:ml-auto md:flex md:w-auto md:items-center md:gap-1 md:border-t-0 md:pt-0"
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
                  "flex h-11 min-w-0 items-center justify-center gap-2 rounded-lg px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3 sm:text-sm",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="order-2 flex shrink-0 items-center gap-1 md:order-3">
          <ThemeToggle />
          <Button
            type="button"
            variant="ghost"
            className="h-11 gap-2 px-2.5 sm:px-3"
            onClick={() => setIsPasswordDialogOpen(true)}
            aria-label="Change password"
          >
            <KeyRound className="size-4" aria-hidden="true" />
            <span className="hidden lg:inline">Change Password</span>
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
            <LogOut className="size-4" aria-hidden="true" />
          </Button>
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

            <div className="flex flex-col gap-2">
              <Label htmlFor="confirm-new-admin-password">
                Confirm new password
              </Label>
              <div className="relative">
                <Input
                  id="confirm-new-admin-password"
                  type={showConfirmNewPassword ? "text" : "password"}
                  value={confirmNewPassword}
                  onChange={(event) =>
                    setConfirmNewPassword(event.target.value)
                  }
                  minLength={6}
                  required
                  autoComplete="new-password"
                  placeholder="Re-enter your new password"
                  aria-invalid={passwordsMismatch ? true : undefined}
                  aria-describedby={
                    passwordsMismatch ? "confirm-password-error" : undefined
                  }
                  className="h-12 pr-12"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    setShowConfirmNewPassword((visible) => !visible)
                  }
                  aria-label={
                    showConfirmNewPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-0.5 top-1/2 size-11 -translate-y-1/2"
                >
                  {showConfirmNewPassword ? (
                    <EyeOff aria-hidden="true" />
                  ) : (
                    <Eye aria-hidden="true" />
                  )}
                </Button>
              </div>
              {passwordsMismatch && (
                <p
                  id="confirm-password-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  New passwords do not match.
                </p>
              )}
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
                  newPassword.length < 6 ||
                  newPassword !== confirmNewPassword
                }
              >
                <KeyRound aria-hidden="true" />
                {isChangingPassword ? "Updating…" : "Update Password"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <LogoutConfirmDialog
        open={isLogoutDialogOpen}
        onOpenChange={setIsLogoutDialogOpen}
        onConfirm={handleSignOut}
        isSigningOut={isSigningOut}
      />
    </header>
  );
}
