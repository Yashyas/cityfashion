"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_KEY = "cf_pwa_prompt_dismissed";

type IosInstallMode = "safari" | "open-in-safari" | null;

export function PwaRegister() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [iosMode, setIosMode] = useState<IosInstallMode>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore service worker registration errors in unsupported contexts
      });
    }

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;

    if (isStandalone || sessionStorage.getItem(DISMISS_KEY) === "1") {
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setDismissed(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    const ua = window.navigator.userAgent;
    const isIos =
      /iPad|iPhone|iPod/.test(ua) ||
      (window.navigator.platform === "MacIntel" &&
        window.navigator.maxTouchPoints > 1);
    const isNonSafariIosBrowser =
      /CriOS|FxiOS|EdgiOS|OPiOS|FBAN|FBAV|Instagram|WhatsApp|Line\//i.test(
        ua
      );
    const isSafari = /Safari/.test(ua) && !isNonSafariIosBrowser;
    const nextIosMode: IosInstallMode = isIos
      ? isSafari
        ? "safari"
        : "open-in-safari"
      : null;
    const timer =
      nextIosMode !== null
        ? window.setTimeout(() => setIosMode(nextIosMode), 0)
        : null;

    return () => {
      if (timer !== null) {
        window.clearTimeout(timer);
      }
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
    setDeferredPrompt(null);
    setIosMode(null);
  };

  if (dismissed || (!deferredPrompt && !iosMode)) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Install City Fashion app"
      className="fixed bottom-4 inset-x-4 z-50 mx-auto max-w-md rounded-xl border border-border bg-card p-4 shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="font-serif text-base font-medium text-foreground">
            Install City Fashion
          </p>
          {deferredPrompt ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              Add the app to your home screen for quick counter check-ins.
            </p>
          ) : iosMode === "safari" ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              Tap the Share icon in Safari and select{" "}
              <span className="font-medium text-foreground">
                Add to Home Screen
              </span>
              .
            </p>
          ) : (
            <p className="text-xs leading-relaxed text-muted-foreground">
              Open this page in{" "}
              <span className="font-medium text-foreground">Safari</span>, then
              tap Share and select{" "}
              <span className="font-medium text-foreground">
                Add to Home Screen
              </span>
              .
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install prompt"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      {deferredPrompt && (
        <Button
          type="button"
          onClick={handleInstallClick}
          className="mt-3 h-10 w-full"
        >
          <Download className="size-4" aria-hidden="true" />
          Install App
        </Button>
      )}
    </div>
  );
}
