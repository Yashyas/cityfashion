"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, Store } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SHOP_CONFIG } from "@/config/shop";
import { authClient } from "@/lib/auth-client";

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    router.prefetch("/");
    return () => {
      setIsPending(false);
      setIsRedirecting(false);
      setPassword("");
      setError(null);
    };
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending || isRedirecting) return;
    setError(null);
    setPhoneError(null);

    // Accept the number as typed, with an optional country code or leading zero.
    const digits = phoneNumber.replace(/\D/g, "");
    let normalizedPhone = digits;
    if (digits.length === 12 && digits.startsWith("91")) {
      normalizedPhone = digits.slice(-10);
    } else if (digits.length === 11 && digits.startsWith("0")) {
      normalizedPhone = digits.slice(-10);
    }

    if (!/^\d{10}$/.test(normalizedPhone)) {
      setPhoneError("Enter a valid 10-digit mobile number.");
      return;
    }

    setIsPending(true);

    try {
      const result = await authClient.signUp.email({
        name,
        email,
        password,
        phoneNumber: normalizedPhone,
      } as Parameters<typeof authClient.signUp.email>[0]);

      if (result.error) {
        const message =
          result.error.message ?? "Could not create your account. Please try again.";
        setError(message);
        toast.error(message);
        setIsPending(false);
        return;
      }

      setIsRedirecting(true);
      toast.success("Account created!");
      router.replace("/");
      router.refresh();
    } catch {
      const message = "Something went wrong. Please try again.";
      setError(message);
      toast.error(message);
      setIsPending(false);
    }
  }

  const isBusy = isPending || isRedirecting;

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-8 sm:py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 text-foreground">
            <Store className="size-5" strokeWidth={1.5} aria-hidden="true" />
            <span className="font-serif text-3xl leading-none tracking-tight">
              {SHOP_CONFIG.name}
            </span>
          </div>
        </div>

        <Card className="border-border/80 shadow-sm">
          <CardHeader className="gap-1.5">
            <CardTitle className="font-serif text-2xl font-normal tracking-tight">
              Create your account
            </CardTitle>
            <CardDescription>
              Keep every {SHOP_CONFIG.name} visit on one streak card.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  id="signup-error"
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                >
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-describedby={error ? "signup-error" : undefined}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-describedby={error ? "signup-error" : undefined}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="10-digit mobile number"
                  required
                  value={phoneNumber}
                  onChange={(event) => {
                    setPhoneNumber(event.target.value);
                    setPhoneError(null);
                  }}
                  aria-invalid={phoneError ? true : undefined}
                  aria-describedby={
                    phoneError
                      ? "phone-error"
                      : error
                        ? "signup-error"
                        : undefined
                  }
                  className="h-11"
                />
                {phoneError && (
                  <p id="phone-error" role="alert" className="text-sm text-destructive">
                    {phoneError}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    minLength={6}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-describedby={error ? "signup-error" : undefined}
                    className="h-11 pr-11"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 h-11 min-h-11 w-11 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </Button>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isBusy}
                className="h-11 min-h-11 w-full gap-2"
              >
                {isBusy ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    {isRedirecting ? "Redirecting..." : "Creating account..."}
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter>
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-foreground underline underline-offset-4 hover:no-underline"
              >
                Sign in
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
