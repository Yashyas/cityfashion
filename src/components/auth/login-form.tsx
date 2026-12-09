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

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    router.prefetch("/");
    router.prefetch("/admin/validate");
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
    setIsPending(true);

    try {
      const result = await authClient.signIn.email({ email, password });

      if (result.error) {
        const message =
          result.error.message ?? "Unable to sign in. Check your details and try again.";
        setError(message);
        toast.error(message);
        setIsPending(false);
        return;
      }

      // The admin plugin adds `role` to the user; fall back to a fresh session
      // when the sign-in response does not include it.
      const role =
        result.data?.user?.role ?? (await authClient.getSession()).data?.user?.role;

      setIsRedirecting(true);
      router.replace(role === "admin" ? "/admin/validate" : "/");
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
              Sign in
            </CardTitle>
            <CardDescription>
              Sign in to manage your {SHOP_CONFIG.name} streak card.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  id="login-error"
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                >
                  {error}
                </div>
              )}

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
                  aria-describedby={error ? "login-error" : undefined}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    minLength={6}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-describedby={error ? "login-error" : undefined}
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
                    {isRedirecting ? "Redirecting..." : "Signing in..."}
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex-col items-start gap-3">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Forgot password? Visit the shop counter with your registered email to reset it.
            </p>
            <p className="text-sm text-muted-foreground">
              New here?{" "}
              <Link
                href="/signup"
                className="font-medium text-foreground underline underline-offset-4 hover:no-underline"
              >
                Create a customer account
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
