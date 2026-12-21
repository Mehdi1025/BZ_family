"use client";

import { useCallback, useEffect, useState } from "react";
import {
  clearDeferredPrompt,
  getDeferredPrompt,
  subscribePwaInstall,
  type BeforeInstallPromptEvent,
} from "@/components/pwa/pwa-install-store";

export function isIosDevice() {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !("MSStream" in window);
}

/** Installation PWA iOS : uniquement via Safari. */
export function isIosSafari() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua);
  const webkit = /Safari/.test(ua);
  const other = /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return ios && webkit && !other;
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [iosSafari, setIosSafari] = useState(false);

  useEffect(() => {
    setInstalled(isStandalone());
    setIos(isIosDevice());
    setIosSafari(isIosSafari());

    const sync = () => setDeferredPrompt(getDeferredPrompt());
    sync();
    const unsub = subscribePwaInstall(sync);
    return () => {
      unsub();
    };
  }, []);

  const canNativeInstall = Boolean(deferredPrompt);
  const showIosHelp = ios && !installed && !canNativeInstall;

  const install = useCallback(async () => {
    const prompt = getDeferredPrompt();
    if (prompt) {
      try {
        await prompt.prompt();
        await prompt.userChoice;
      } finally {
        clearDeferredPrompt();
      }
      return "prompted" as const;
    }
    if (showIosHelp) return "ios" as const;
    return "open-app" as const;
  }, [showIosHelp]);

  return {
    installed,
    canNativeInstall,
    showIosHelp,
    iosSafari,
    install,
  };
}