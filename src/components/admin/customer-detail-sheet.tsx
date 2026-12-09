"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, KeyRound, User } from "lucide-react";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { toast } from "sonner";

import { adminResetPasswordAction } from "@/actions/admin.actions";
import { getPlanConfig } from "@/config/shop";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  useAdminStore,
  type SerializedCustomer,
} from "@/stores/use-admin-store";

export function buildWhatsAppUrl(
  phoneNumber: string | null,
  name: string
): string | null {
  if (!phoneNumber) return null;

  const digits = phoneNumber.replace(/\D/g, "");
  let normalized: string;

  if (digits.length === 10) {
    normalized = `91${digits}`;
  } else if (digits.length === 11 && digits.startsWith("0")) {
    normalized = `91${digits.slice(1)}`;
  } else if (digits.length === 12 && digits.startsWith("91")) {
    normalized = digits;
  } else {
    return null;
  }

  return `https://wa.me/${normalized}?text=${encodeURIComponent(
    `Hi ${name}, greetings from City Fashion!`
  )}`;
}

export function CustomerDetailSheet() {
  const customers = useAdminStore((state) => state.customers);
  const selectedCustomerId = useAdminStore((state) => state.selectedCustomerId);
  const closeCustomerSheet = useAdminStore((state) => state.closeCustomerSheet);
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const customer: SerializedCustomer | null =
    customers.find((item) => item.id === selectedCustomerId) ?? null;

  async function handleResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!customer || isResetting) return;

    setIsResetting(true);
    try {
      const result = await adminResetPasswordAction({
        userId: customer.id,
        newPassword,
      });

      if (result.ok) {
        toast.success("Password reset", {
          description: `${customer.name}'s password has been updated.`,
        });
        setNewPassword("");
        setShowPassword(false);
      } else {
        toast.error("Could not reset password", { description: result.error });
      }
    } catch {
      toast.error("Could not reset password", {
        description: "Please try again.",
      });
    } finally {
      setIsResetting(false);
    }
  }

  const joinedDate = customer
    ? new Date(customer.createdAt).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";
  const planConfig = customer?.activeCard
    ? getPlanConfig(customer.activeCard.bonusCount)
    : null;
  const planText = planConfig?.title ?? "Not Selected";
  const statusText = customer?.activeCard
    ? "ACTIVE"
    : customer && customer.completedCardsCount > 0
      ? "COMPLETED"
      : "NO PLAN";
  const whatsAppUrl = customer
    ? buildWhatsAppUrl(customer.phoneNumber, customer.name)
    : null;

  return (
    <Sheet
      open={Boolean(customer)}
      onOpenChange={(open) => {
        if (!open) {
          closeCustomerSheet();
          setNewPassword("");
          setShowPassword(false);
        }
      }}
    >
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full gap-0 overflow-y-auto p-0 sm:max-w-md"
      >
        {customer && (
          <>
            <SheetHeader className="gap-0 border-b p-5">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <User className="size-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                  <SheetTitle className="font-serif text-2xl">
                    {customer.name}
                  </SheetTitle>
                  <SheetDescription className="truncate">
                    {customer.email}
                  </SheetDescription>
                </div>
                <SheetClose
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-11"
                      aria-label="Close customer details"
                    />
                  }
                >
                  <span aria-hidden="true" className="text-xl leading-none">
                    ×
                  </span>
                </SheetClose>
              </div>
            </SheetHeader>

            <div className="flex flex-col gap-5 p-5">
              {whatsAppUrl && (
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ className: "h-11 w-full gap-2" })}
                >
                  <WhatsAppIcon />
                  Message on WhatsApp
                </a>
              )}

              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
                <dt className="text-muted-foreground">Joined</dt>
                <dd className="text-right font-medium">{joinedDate}</dd>

                <dt className="text-muted-foreground">Phone</dt>
                <dd className="text-right font-medium">
                  {customer.phoneNumber ?? "Not provided"}
                </dd>

                <dt className="text-muted-foreground">Plan</dt>
                <dd className="text-right font-medium">{planText}</dd>

                {planConfig && (
                  <>
                    <dt className="text-muted-foreground">Reward</dt>
                    <dd className="text-right font-medium">
                      {planConfig.rewardHeadline}
                    </dd>
                  </>
                )}

                <dt className="text-muted-foreground">Status</dt>
                <dd className="flex justify-end">
                  <Badge
                    variant={statusText === "COMPLETED" ? "secondary" : "outline"}
                  >
                    {statusText}
                  </Badge>
                </dd>

                <dt className="text-muted-foreground">Validated check-ins</dt>
                <dd className="text-right font-medium tabular-nums">
                  {customer.activeCard
                    ? `${customer.activeCard.validatedCount} / ${customer.activeCard.targetCount}`
                    : "—"}
                </dd>
                {customer.activeCard && customer.activeCard.bonusCount > 0 && (
                  <p className="col-span-2 text-xs text-muted-foreground">
                    Includes {customer.activeCard.bonusCount} bonus visits
                  </p>
                )}

                <dt className="text-muted-foreground">Completed cards</dt>
                <dd className="text-right font-medium tabular-nums">
                  {customer.completedCardsCount}
                </dd>
              </dl>

              {customer.activeCard?.pendingCode && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-dashed px-3 py-2.5 text-sm">
                  <span className="text-muted-foreground">
                    Current pending code
                  </span>
                  <span className="font-medium tracking-[0.15em]">
                    {customer.activeCard.pendingCode}
                  </span>
                </div>
              )}

              <Separator />

              <form
                onSubmit={handleResetPassword}
                className="flex flex-col gap-3"
                noValidate
              >
                <div className="flex flex-col gap-2">
                  <Label htmlFor="reset-password">New password</Label>
                  <div className="relative">
                    <Input
                      id="reset-password"
                      type={showPassword ? "text" : "password"}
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
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-0.5 top-1/2 size-11 -translate-y-1/2"
                    >
                      {showPassword ? (
                        <EyeOff aria-hidden="true" />
                      ) : (
                        <Eye aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="h-12 w-full"
                  disabled={isResetting || newPassword.length < 6}
                >
                  <KeyRound aria-hidden="true" />
                  {isResetting ? "Resetting…" : "Reset Password"}
                </Button>
              </form>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
