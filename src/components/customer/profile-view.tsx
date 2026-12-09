"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { toast } from "sonner";
import {
  Calendar,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Phone,
  RefreshCw,
  User,
} from "lucide-react";

import {
  changeCustomerPasswordAction,
  getCustomerProfileAction,
} from "@/actions/tracker.actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTrackerStore } from "@/stores/use-tracker-store";

function ProfileSkeleton() {
  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      role="status"
      aria-label="Loading your profile"
    >
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 lg:col-span-5">
        <div className="h-6 w-36 animate-pulse rounded bg-muted" />
        <div className="flex flex-col gap-4 pt-1">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 border-t pt-3 first:border-t-0 first:pt-0"
            >
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="h-4 w-28 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 lg:col-span-7">
        <div className="h-6 w-40 animate-pulse rounded bg-muted" />
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex flex-col gap-2">
            <div className="h-4 w-28 animate-pulse rounded bg-muted" />
            <div className="h-11 w-full animate-pulse rounded-lg bg-muted" />
          </div>
        ))}
        <div className="h-11 w-full animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  );
}

function ProfileLoadError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-5"
    >
      <p className="text-sm leading-relaxed text-foreground">{message}</p>
      <Button type="button" variant="outline" className="h-11" onClick={onRetry}>
        <RefreshCw className="size-4" aria-hidden="true" />
        Try again
      </Button>
    </div>
  );
}

interface PasswordFieldProps {
  id: string;
  label: string;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggleVisible: () => void;
  invalid?: boolean;
  describedBy?: string;
}

function PasswordField({
  id,
  label,
  autoComplete,
  value,
  onChange,
  visible,
  onToggleVisible,
  invalid,
  describedBy,
}: PasswordFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={6}
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className="h-11 min-h-11 pr-11"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onToggleVisible}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 h-11 min-h-11 w-11 text-muted-foreground hover:text-foreground"
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
        </Button>
      </div>
    </div>
  );
}

export function ProfileView() {
  const hasLoadedProfile = useTrackerStore((state) => state.hasLoadedProfile);
  const profile = useTrackerStore((state) => state.profile);
  const setProfileData = useTrackerStore((state) => state.setProfileData);

  const didFetchRef = useRef(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      const res = await getCustomerProfileAction();
      if (!res.ok) {
        didFetchRef.current = false;
        setLoadError(res.error);
        toast.error(res.error);
        return;
      }
      setLoadError(null);
      setProfileData(res.data);
    } catch {
      didFetchRef.current = false;
      const message = "Could not load your profile. Please try again.";
      setLoadError(message);
      toast.error(message);
    }
  }, [setProfileData]);

  useEffect(() => {
    if (!hasLoadedProfile && !didFetchRef.current) {
      didFetchRef.current = true;
      void loadProfile();
    }
  }, [hasLoadedProfile, loadProfile]);

  if (!profile) {
    return loadError ? (
      <ProfileLoadError
        message={loadError}
        onRetry={() => {
          didFetchRef.current = true;
          void loadProfile();
        }}
      />
    ) : (
      <ProfileSkeleton />
    );
  }

  const memberSince = new Date(profile.createdAt).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const details = [
    { label: "Name", value: profile.name, Icon: User },
    { label: "Email", value: profile.email, Icon: Mail },
    {
      label: "Phone Number",
      value: profile.phoneNumber ?? "Not provided",
      Icon: Phone,
    },
    { label: "Member Since", value: memberSince, Icon: Calendar },
  ];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (newPassword !== confirmNewPassword) {
      setError("New passwords do not match.");
      toast.error("New passwords do not match");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await changeCustomerPasswordAction({
        currentPassword,
        newPassword,
      });

      if (!result.ok) {
        setError(result.error);
        toast.error(result.error);
        return;
      }

      toast.success("Password updated");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch {
      const message = "Could not update your password. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <Card className="gap-0 lg:col-span-5">
        <CardHeader className="gap-2">
          <CardTitle className="font-serif text-lg leading-snug">
            Account Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col">
            {details.map(({ label, value, Icon }) => (
              <div
                key={label}
                className="flex flex-col gap-1 border-t py-3 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
              >
                <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Icon
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  {label}
                </dt>
                <dd className="min-w-0 break-all text-sm font-medium text-foreground sm:text-right">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Card className="gap-0 lg:col-span-7">
        <CardHeader className="gap-2">
          <CardTitle className="flex items-center gap-2 font-serif text-lg leading-snug">
            <KeyRound
              className="size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            Change Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <PasswordField
              id="currentPassword"
              label="Current Password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(value) => {
                setCurrentPassword(value);
                setError(null);
              }}
              visible={showCurrent}
              onToggleVisible={() => setShowCurrent((visible) => !visible)}
            />
            <PasswordField
              id="newPassword"
              label="New Password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(value) => {
                setNewPassword(value);
                setError(null);
              }}
              visible={showNew}
              onToggleVisible={() => setShowNew((visible) => !visible)}
            />
            <PasswordField
              id="confirmNewPassword"
              label="Confirm New Password"
              autoComplete="new-password"
              value={confirmNewPassword}
              onChange={(value) => {
                setConfirmNewPassword(value);
                setError(null);
              }}
              visible={showConfirm}
              onToggleVisible={() => setShowConfirm((visible) => !visible)}
              invalid={Boolean(error)}
              describedBy={error ? "password-error" : undefined}
            />
            {error && (
              <p
                id="password-error"
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 min-h-11 w-full gap-2"
            >
              {isSubmitting && (
                <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
              )}
              {isSubmitting ? "Updating password…" : "Update password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
