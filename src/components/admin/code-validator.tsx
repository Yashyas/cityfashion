"use client";

import { useRef, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, QrCode } from "lucide-react";

import { validateCodeAction } from "@/actions/admin.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminStore } from "@/stores/use-admin-store";

type SuccessDetails = {
  customerName: string;
  customerEmail: string;
  validatedCount: number;
  targetCount: number;
  isCompleted: boolean;
};

export function CodeValidator() {
  const [code, setCode] = useState("");
  const [success, setSuccess] = useState<SuccessDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const recentValidations = useAdminStore((state) => state.recentValidations);
  const addValidation = useAdminStore((state) => state.addValidation);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await validateCodeAction(code);

      if (result.ok) {
        const { code: validatedCode, ...details } = result.data;
        setSuccess(details);
        setError(null);
        setCode("");
        addValidation({
          ...details,
          code: validatedCode,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        });
      } else {
        setError(result.error);
        setSuccess(null);
      }
    } catch {
      setError("Could not validate the code. Please try again.");
      setSuccess(null);
    } finally {
      setIsSubmitting(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <Card className="gap-0 py-0">
          <CardContent className="p-5">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
              <div className="flex flex-col gap-2">
                <Label htmlFor="checkin-code">Check-in code</Label>
                <Input
                  id="checkin-code"
                  ref={inputRef}
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value.toUpperCase().replace(/\s+/g, ""));
                    setError(null);
                    setSuccess(null);
                  }}
                  maxLength={6}
                  autoFocus
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={Boolean(error) || undefined}
                  aria-describedby={error ? "checkin-error" : undefined}
                  placeholder="------"
                  className="h-16 text-center text-3xl font-mono tracking-[0.3em] uppercase"
                />
                <p className="text-xs text-muted-foreground">
                  Six characters from the customer&apos;s streak card.
                </p>
              </div>

              {error && (
                <div
                  id="checkin-error"
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
                >
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="flex flex-col gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900"
                >
                  <div className="flex items-center gap-2 font-medium">
                    <CheckCircle2
                      className="size-4 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    Code validated
                  </div>
                  <div className="pl-6">
                    <p className="font-medium">{success.customerName}</p>
                    <p className="text-emerald-800">{success.customerEmail}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 tabular-nums">
                      <span>
                        {success.validatedCount} / {success.targetCount} visits
                      </span>
                      {success.isCompleted && (
                        <Badge className="bg-emerald-600 text-white">
                          Card complete
                        </Badge>
                      )}
                    </p>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="h-12 w-full"
                disabled={isSubmitting || code.length === 0}
              >
                <QrCode aria-hidden="true" />
                {isSubmitting ? "Validating…" : "Validate Check-In"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <section
        aria-labelledby="session-log"
        className="flex flex-col gap-2 lg:col-span-7"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="session-log" className="text-sm font-semibold">
            Validated This Session
          </h2>
          <span className="text-xs tabular-nums text-muted-foreground">
            {recentValidations.length} logged
          </span>
        </div>

        {recentValidations.length === 0 ? (
          <p className="rounded-lg border border-dashed px-3 py-5 text-center text-sm text-muted-foreground">
            No codes validated yet.
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-lg border bg-card">
            {recentValidations.map((entry) => (
              <li
                key={`${entry.code}-${entry.timestamp}`}
                className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium">
                      {entry.customerName}
                    </span>
                    {entry.isCompleted && (
                      <Badge variant="secondary">Complete</Badge>
                    )}
                  </div>
                  <span className="truncate text-xs text-muted-foreground">
                    {entry.customerEmail}
                  </span>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-0.5">
                  <span className="text-xs uppercase tracking-[0.15em]">
                    {entry.code}
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {entry.validatedCount} / {entry.targetCount} · {entry.timestamp}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
