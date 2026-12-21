"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { PwaIosHelpDialog } from "@/components/pwa/PwaIosHelpDialog";
import { usePwaInstall } from "@/components/pwa/usePwaInstall";

export function PwaAppInstallCard() {
  const { installed, canNativeInstall, showIosHelp, iosSafari, install } = usePwaInstall();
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
          {canNativeInstall
            ? "Ajoute l'app sur ton écran d'accueil en un clic."
            : showIosHelp
              ? iosSafari
                ? "Utilise le bouton ci-dessous puis Partager → Sur l'écran d'accueil."
                : "Pour installer, ouvre cette page dans Safari."
              : "Si le bouton ne propose pas l'installation, utilise le menu du navigateur (⋮) → Installer l'application."}
        </p>
        <button
          type="button"
          onClick={onInstall}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-encre text-sm font-bold text-papier"
        >
          <Download className="h-4 w-4" aria-hidden />
          {canNativeInstall ? "Installer maintenant" : "Comment installer"}
        </button>
      </div>
      <PwaIosHelpDialog open={iosOpen} onOpenChange={setIosOpen} />
    </>
  );
}