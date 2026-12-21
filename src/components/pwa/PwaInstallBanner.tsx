"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { PwaIosHelpDialog } from "@/components/pwa/PwaIosHelpDialog";
import { useIsMobile } from "@/components/pwa/useIsMobile";
import { usePwaInstall } from "@/components/pwa/usePwaInstall";

const DISMISS_KEY = "bz-pwa-banner-dismiss";
const DISMISS_DAYS = 14;
const HEADER_PX = 72;
const BANNER_CLASS = "pwa-install-banner";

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
  const [iosOpen, setIosOpen] = useState(false);

  useEffect(() => {
    setHidden(isDismissed());
  }, []);

  const visible = isMobile && !installed && !hidden;

  useEffect(() => {
    const root = document.documentElement;
    if (visible) root.classList.add(BANNER_CLASS);
    else root.classList.remove(BANNER_CLASS);
    return () => root.classList.remove(BANNER_CLASS);
  }, [visible]);

  async function onInstall() {
    const result = await install();
    if (result === "ios") {
      setIosOpen(true);
      return;
    }
    if (result === "open-app") {
      window.location.href = "/app/install";
    }
  }

  if (!visible) return null;

  return (
    <>
    <div
      className="fixed inset-x-0 z-40 border-b border-signal/25 bg-papier px-4 py-3 text-sm text-encre shadow-sm md:hidden"
      style={{ top: HEADER_PX }}
      role="region"
      aria-label="Installer l'application BZ Family"
    >
      <p className="text-center font-medium leading-snug">
        <span className="font-bold">App BZ Family</span>
        <br />
        <span className="text-encre/75">Agenda, actus et dons sur ton mobile.</span>
      </p>
      <div className="mt-3 flex items-center justify-center gap-2">
        {canNativeInstall ? (
          <button
            type="button"
            onClick={onInstall}
            className="inline-flex h-10 min-w-[7.5rem] flex-1 items-center justify-center gap-1.5 rounded-full bg-encre px-4 text-xs font-bold text-papier"
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            Installer
          </button>
        ) : (
          <Link
            href="/app/install"
            className="inline-flex h-10 min-w-[7.5rem] flex-1 items-center justify-center gap-1.5 rounded-full bg-encre px-4 text-xs font-bold text-papier"
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            Installer (guide)
          </Link>
        )}
        <Link
          href="/app/install"
          className="inline-flex h-10 min-w-[7.5rem] flex-1 items-center justify-center rounded-full border border-encre/20 px-4 text-xs font-semibold"
        >
          Voir l&apos;app
        </Link>
        <button
          type="button"
          onClick={() => {
            dismiss();
            setHidden(true);
          }}
          className="shrink-0 rounded-full p-2 text-encre/50 hover:bg-encre/5"
          aria-label="Masquer cette bannière"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
    <PwaIosHelpDialog open={iosOpen} onOpenChange={setIosOpen} />
    </>
  );
}