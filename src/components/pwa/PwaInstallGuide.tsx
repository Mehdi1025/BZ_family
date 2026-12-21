"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, Share2 } from "lucide-react";
import { PwaIosHelpDialog } from "@/components/pwa/PwaIosHelpDialog";
import { preparePwaInstall } from "@/components/pwa/preparePwaInstall";
import { siteConfig } from "@/lib/site";
import { usePwaInstall } from "@/components/pwa/usePwaInstall";

type Platform = "ios-safari" | "ios-other" | "android" | "desktop" | "unknown";

function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "unknown";
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua);
  const android = /Android/.test(ua);
  const safari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);

  if (ios && safari) return "ios-safari";
  if (ios) return "ios-other";
  if (android) return "android";
  if (window.matchMedia("(max-width: 767px)").matches) return "unknown";
  return "desktop";
}

export function PwaInstallGuide() {
  const { installed, canNativeInstall, install } = usePwaInstall();
  const [platform, setPlatform] = useState<Platform>("unknown");
  const [preparing, setPreparing] = useState(true);
  const [copied, setCopied] = useState(false);
  const [iosOpen, setIosOpen] = useState(false);
  const [installError, setInstallError] = useState<string | null>(null);

  const installPageUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/app/install`
      : `${siteConfig.url}/app/install`;

  useEffect(() => {
    const p = detectPlatform();
    setPlatform(p);
    if (p === "ios-safari") setIosOpen(true);

    let cancelled = false;
    (async () => {
      const status = await preparePwaInstall();
      if (!cancelled) setPreparing(status === "reloading");
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  async function onNativeInstall() {
    setInstallError(null);
    try {
      const result = await install();
      if (result === "prompted") return;
      if (result === "ios") {
        setIosOpen(true);
        return;
      }
      setInstallError(
        "Chrome n’a pas ouvert la fenêtre d’installation. Utilise le menu ⋮ → Installer l’application.",
      );
    } catch {
      setInstallError("Installation annulée ou impossible. Utilise le menu du navigateur.");
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(installPageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  if (installed) {
    return (
      <div className="rounded-2xl border border-encre/15 bg-card p-6 text-center">
        <p className="font-bold text-signal-deep">L&apos;app est déjà installée.</p>
        <Link
          href="/app"
          className="mt-4 inline-flex h-11 items-center rounded-full bg-encre px-6 text-sm font-bold text-papier"
        >
          Ouvrir l&apos;app
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-encre/15 bg-card p-5 text-sm text-encre/85">
        <p className="font-bold text-encre">Ce n&apos;est pas un fichier à télécharger</p>
        <p className="mt-2">
          Une PWA s&apos;ajoute comme un <strong>raccourci app</strong> sur l&apos;écran d&apos;accueil.
          Le navigateur ne lance pas toujours une fenêtre automatique : il faut souvent{" "}
          <strong>2 ou 3 touches</strong> (voir ci-dessous).
        </p>
      </section>

      {preparing ? (
        <p className="text-center text-xs text-encre/50">Préparation de l&apos;installation…</p>
      ) : null}

      {canNativeInstall ? (
        <button
          type="button"
          onClick={onNativeInstall}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-signal text-base font-bold text-white"
        >
          <Download className="h-5 w-5" aria-hidden />
          Lancer l&apos;installation (Android)
        </button>
      ) : null}

      {installError ? (
        <p className="rounded-xl border border-jaune/40 bg-jaune/15 p-3 text-xs text-encre/80">
          {installError}
        </p>
      ) : null}

      {platform === "ios-safari" ? (
        <section className="rounded-2xl border-2 border-signal/40 bg-signal/10 p-5">
          <div className="flex items-center gap-2 font-bold text-signal-deep">
            <Share2 className="h-5 w-5" aria-hidden />
            iPhone — faites ceci maintenant
          </div>
          <ol className="mt-4 space-y-4 text-sm">
            <li className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-encre text-xs font-bold text-papier">
                1
              </span>
              <span>
                Restez sur <strong>cette page</strong> dans Safari.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-encre text-xs font-bold text-papier">
                2
              </span>
              <span>
                En bas de l&apos;écran, touchez <strong>Partager</strong> (carré avec une flèche).
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-encre text-xs font-bold text-papier">
                3
              </span>
              <span>
                Faites défiler, choisissez <strong>Sur l&apos;écran d&apos;accueil</strong>, puis{" "}
                <strong>Ajouter</strong>.
              </span>
            </li>
          </ol>
          <button
            type="button"
            onClick={() => setIosOpen(true)}
            className="mt-4 text-sm font-semibold text-signal-deep underline"
          >
            Rappel visuel
          </button>
        </section>
      ) : null}

      {platform === "ios-other" ? (
        <section className="rounded-2xl border border-jaune/40 bg-jaune/15 p-5">
          <h2 className="font-bold">Passez par Safari</h2>
          <p className="mt-2 text-sm text-encre/80">
            Sur iPhone, <strong>Chrome et Instagram ne peuvent pas installer</strong> l&apos;app.
            Copiez le lien et ouvrez-le dans <strong>Safari</strong>.
          </p>
          <button
            type="button"
            onClick={copyLink}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-encre/20 bg-papier text-sm font-semibold"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Lien copié" : "Copier le lien pour Safari"}
          </button>
        </section>
      ) : null}

      {platform === "android" || platform === "unknown" ? (
        <section className="rounded-2xl border border-encre/15 bg-card p-5">
          <h2 className="font-bold">Android — menu Chrome</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-encre/80">
            <li>Ouvrez cette page dans <strong>Chrome</strong>.</li>
            <li>
              Touchez le menu <strong>⋮</strong> (trois points en haut à droite).
            </li>
            <li>
              Choisissez <strong>Installer l&apos;application</strong> ou{" "}
              <strong>Ajouter à l&apos;écran d&apos;accueil</strong>.
            </li>
          </ol>
          {!canNativeInstall ? (
            <p className="mt-3 text-xs text-encre/55">
              Si l&apos;option n&apos;apparaît pas : restez 20–30 secondes sur le site, rechargez
              une fois, puis rouvrez le menu ⋮.
            </p>
          ) : null}
        </section>
      ) : null}

      {platform === "desktop" ? (
        <section className="rounded-2xl border border-encre/15 bg-card p-5 text-sm text-encre/75">
          <p>
            Utilisez votre <strong>téléphone</strong> : ouvrez{" "}
            <a href={installPageUrl} className="font-semibold text-signal-deep underline">
              {installPageUrl}
            </a>
          </p>
        </section>
      ) : null}

      <Link
        href="/app"
        className="flex h-11 w-full items-center justify-center rounded-full border border-encre/20 text-sm font-semibold"
      >
        Continuer sans installer
      </Link>

      <PwaIosHelpDialog open={iosOpen} onOpenChange={setIosOpen} />
    </div>
  );
}