"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { useIsMobile } from "@/components/pwa/useIsMobile";
import { usePwaInstall } from "@/components/pwa/usePwaInstall";

const DISMISS_KEY = "bz-pwa-banner-dismiss";
const DISMISS_DAYS = 14;

function isDismissed() {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const until = Number.parseInt(raw, 10);
    return Number.isFinite(until) && Date.now() < until;
  } catch {
    return false;
  }
}

function dismiss() {
  try {
    const until = Date.now() + DISMISS_DAYS * 86400000;
    localStorage.setItem(DISMISS_KEY, String(until));
  } catch {
    /* ignore */
  }
}

export function PwaInstallBanner() {
  const isMobile = useIsMobile();
  const { installed, canNativeInstall, install } = usePwaInstall();
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    setHidden(isDismissed());
  }, []);

  if (!isMobile || installed || hidden) return null;

  async function onInstall() {
    const result = await install();
    if (result === "open-app" || result === "ios") window.location.assign("/app");
  }

  return (
    <div
      className="relative z-[60] border-b border-signal/25 bg-signal/10 px-4 py-3 text-sm text-encre md:hidden"
      role="region"
      aria-label="Installer l'application BZ Family"
    >
      <div className="flex flex-col items-stretch gap-3 text-center">
        <p className="font-medium">
          <span className="font-bold">App BZ Family</span> — agenda, actus et dons sur ton mobile.
        </p>
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={onInstall}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-encre px-4 text-xs font-bold text-papier"
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            {canNativeInstall ? "Installer" : "Télécharger"}
          </button>
          <Link
            href="/app"
            className="inline-flex h-10 flex-1 items-center justify-center rounded-full border border-encre/20 px-4 text-xs font-semibold"
          >
            Voir l&apos;app
          </Link>
          <button
            type="button"
            onClick={() => {
              dismiss();
              setHidden(true);
            }}
            className="rounded-full p-2 text-encre/50 hover:bg-encre/5"
            aria-label="Masquer cette bannière"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}