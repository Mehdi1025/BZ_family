"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, ExternalLink } from "lucide-react";
import { PwaIosHelpDialog } from "@/components/pwa/PwaIosHelpDialog";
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
  const [swReady, setSwReady] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);
  const [iosOpen, setIosOpen] = useState(false);

  const appUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/app`
      : `${siteConfig.url}/app`;

  useEffect(() => {
    setPlatform(detectPlatform());
    if (!("serviceWorker" in navigator)) {
      setSwReady(false);
      return;
    }
    navigator.serviceWorker
      .getRegistration("/")
      .then((reg) => setSwReady(Boolean(reg?.active)))
      .catch(() => setSwReady(false));
  }, []);

  async function onNativeInstall() {
    const result = await install();
    if (result === "ios") setIosOpen(true);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(appUrl);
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
        <Link href="/app" className="mt-4 inline-flex h-11 items-center rounded-full bg-encre px-6 text-sm font-bold text-papier">
          Ouvrir l&apos;app
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {canNativeInstall ? (
        <button
          type="button"
          onClick={onNativeInstall}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-signal text-base font-bold text-white"
        >
          <Download className="h-5 w-5" aria-hidden />
          Installer maintenant
        </button>
      ) : null}

      {platform === "ios-safari" ? (
        <section className="rounded-2xl border border-encre/15 bg-card p-5">
          <h2 className="font-bold">Sur iPhone (Safari)</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-encre/80">
            <li>
              Reste sur la page{" "}
              <Link href="/app" className="font-semibold text-signal-deep underline">
                /app
              </Link>
              .
            </li>
            <li>
              Touche <strong>Partager</strong> (icône en bas de l&apos;écran).
            </li>
            <li>
              Choisis <strong>Sur l&apos;écran d&apos;accueil</strong> → <strong>Ajouter</strong>.
            </li>
          </ol>
          <button
            type="button"
            onClick={() => setIosOpen(true)}
            className="mt-4 text-sm font-semibold text-signal-deep underline"
          >
            Voir l&apos;aide détaillée
          </button>
        </section>
      ) : null}

      {platform === "ios-other" ? (
        <section className="rounded-2xl border border-jaune/40 bg-jaune/15 p-5">
          <h2 className="font-bold">Ouvre Safari d&apos;abord</h2>
          <p className="mt-2 text-sm text-encre/80">
            Sur iPhone, l&apos;installation ne fonctionne que dans <strong>Safari</strong>, pas
            Chrome ni Instagram.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-encre/20 bg-papier text-sm font-semibold"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Lien copié" : "Copier le lien de l'app"}
            </button>
            <p className="text-xs text-encre/60">Colle-le dans Safari, puis suis les étapes Partager → Écran d&apos;accueil.</p>
          </div>
        </section>
      ) : null}

      {platform === "android" ? (
        <section className="rounded-2xl border border-encre/15 bg-card p-5">
          <h2 className="font-bold">Sur Android (Chrome)</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-encre/80">
            <li>
              Ouvre{" "}
              <Link href="/app" className="font-semibold text-signal-deep underline">
                la page /app
              </Link>
              .
            </li>
            <li>
              Menu <strong>⋮</strong> (en haut à droite).
            </li>
            <li>
              <strong>Installer l&apos;application</strong> ou{" "}
              <strong>Ajouter à l&apos;écran d&apos;accueil</strong>.
            </li>
          </ol>
          {!canNativeInstall ? (
            <p className="mt-3 text-xs text-encre/55">
              Si le menu n&apos;affiche pas « Installer », attends quelques secondes sur la page
              puis réessaie, ou utilise le bouton ci-dessus quand il apparaît.
            </p>
          ) : null}
        </section>
      ) : null}

      {platform === "desktop" ? (
        <section className="rounded-2xl border border-encre/15 bg-card p-5 text-sm text-encre/75">
          <p>
            Sur ordinateur, scanne le site depuis ton téléphone ou ouvre{" "}
            <a href={appUrl} className="font-semibold text-signal-deep underline">
              {appUrl}
            </a>{" "}
            sur mobile.
          </p>
        </section>
      ) : null}

      <Link
        href="/app"
        className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-encre/20 text-sm font-semibold"
      >
        <ExternalLink className="h-4 w-4" aria-hidden />
        Aller sur l&apos;app
      </Link>

      {swReady === false ? (
        <p className="text-center text-xs text-encre/50">
          Service worker non actif : recharge la page une fois, puis réessaie l&apos;installation.
        </p>
      ) : null}

      <PwaIosHelpDialog open={iosOpen} onOpenChange={setIosOpen} />
    </div>
  );
}