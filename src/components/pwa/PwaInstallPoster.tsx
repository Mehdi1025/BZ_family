"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Download, Smartphone } from "lucide-react";
import { PwaIosHelpDialog } from "@/components/pwa/PwaIosHelpDialog";
import { usePwaInstall } from "@/components/pwa/usePwaInstall";

export function PwaInstallPoster() {
  const { installed, canNativeInstall, showIosHelp, install } = usePwaInstall();
  const [iosOpen, setIosOpen] = useState(false);

  if (installed) return null;

  async function onInstallClick() {
    const result = await install();
    if (result === "ios") {
      setIosOpen(true);
      return;
    }
    if (result === "open-app") {
      window.location.href = "/app/install";
    }
  }

  return (
    <section className="section-padding" aria-labelledby="pwa-poster-title">
      <div className="container-bz">
        <div className="relative overflow-hidden rounded-[28px] border border-encre/10 bg-encre text-papier lg:grid lg:grid-cols-12 lg:items-center">
          <div className="relative hidden aspect-[4/5] lg:col-span-5 lg:block">
            <Image
              src="/images/logo-bz-family.png"
              alt=""
              fill
              className="object-contain p-12 opacity-90"
              sizes="40vw"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-encre" />
          </div>

          <div className="relative p-8 sm:p-10 lg:col-span-7 lg:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-papier/55">
              Application
            </p>
            <h2 id="pwa-poster-title" className="display mt-4 text-[clamp(2.2rem,5vw,3.5rem)] leading-tight">
              Télécharge{" "}
              <span className="serif-accent text-signal-light">notre app</span>
            </h2>
            <p className="mt-4 max-w-xl text-papier/75">
              Événements, actualités, dons et bénévolat — l&apos;essentiel de BZ Family sur ton
              téléphone, sans passer par le navigateur à chaque fois.
            </p>

            <ul className="mt-6 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide text-papier/80">
              <li className="rounded-full border border-papier/20 px-3 py-1.5">Agenda</li>
              <li className="rounded-full border border-papier/20 px-3 py-1.5">Actus</li>
              <li className="rounded-full border border-papier/20 px-3 py-1.5">Dons</li>
              <li className="rounded-full border border-papier/20 px-3 py-1.5">Bénévoles</li>
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              {canNativeInstall ? (
                <button
                  type="button"
                  onClick={onInstallClick}
                  className="inline-flex h-14 items-center gap-2 rounded-full bg-signal px-7 text-base font-bold text-white transition-colors hover:bg-papier hover:text-encre"
                >
                  <Download className="h-5 w-5" aria-hidden />
                  Installer l&apos;application
                </button>
              ) : (
                <Link
                  href="/app/install"
                  className="inline-flex h-14 items-center gap-2 rounded-full bg-signal px-7 text-base font-bold text-white transition-colors hover:bg-papier hover:text-encre"
                >
                  <Download className="h-5 w-5" aria-hidden />
                  Voir le guide d&apos;install
                </Link>
              )}
              <Link
                href="/app/install"
                className="inline-flex h-14 items-center gap-2 rounded-full border border-papier/30 px-7 text-base font-semibold transition-colors hover:bg-papier hover:text-encre"
              >
                <Smartphone className="h-5 w-5" aria-hidden />
                Ouvrir l&apos;app
              </Link>
            </div>

            {showIosHelp ? (
              <p className="mt-4 text-sm text-papier/60">
                iPhone : utilise <strong>Safari</strong>, puis Partager → Sur l&apos;écran d&apos;accueil.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <PwaIosHelpDialog open={iosOpen} onOpenChange={setIosOpen} />
    </section>
  );
}