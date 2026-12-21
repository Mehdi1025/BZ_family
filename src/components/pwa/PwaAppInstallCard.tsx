"use client";

import Link from "next/link";
import { useState } from "react";
import { Download } from "lucide-react";
import { PwaIosHelpDialog } from "@/components/pwa/PwaIosHelpDialog";
import { usePwaInstall } from "@/components/pwa/usePwaInstall";

export function PwaAppInstallCard() {
  const { installed, canNativeInstall, install } = usePwaInstall();
  const [iosOpen, setIosOpen] = useState(false);

  if (installed) return null;

  async function onInstall() {
    const result = await install();
    if (result === "ios") setIosOpen(true);
  }

  return (
    <>
      <div className="rounded-2xl border border-signal/30 bg-signal/10 p-4">
        <p className="text-sm font-bold">Installer BZ Family</p>
        <p className="mt-1 text-xs text-encre/70">
          Ajoute l&apos;app sur ton écran d&apos;accueil (agenda, actus, dons, bénévolat).
        </p>
        {canNativeInstall ? (
          <button
            type="button"
            onClick={onInstall}
            className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-encre text-sm font-bold text-papier"
          >
            <Download className="h-4 w-4" aria-hidden />
            Installer maintenant
          </button>
        ) : (
          <Link
            href="/app/install"
            className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-encre text-sm font-bold text-papier"
          >
            <Download className="h-4 w-4" aria-hidden />
            Comment installer
          </Link>
        )}
      </div>
      <PwaIosHelpDialog open={iosOpen} onOpenChange={setIosOpen} />
    </>
  );
}