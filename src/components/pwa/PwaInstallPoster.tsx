"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { usePwaInstall } from "@/components/pwa/usePwaInstall";

export function PwaInstallPoster() {
  const { installed, canNativeInstall, showIosHelp, install } = usePwaInstall();
  const [iosOpen, setIosOpen] = useState(false);

  if (installed) return null;

  async function onInstallClick() {
    const result = await install();
    if (result === "ios") setIosOpen(true);
    if (result === "open-app") window.location.assign("/app");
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
              <button
                type="button"
                onClick={onInstallClick}
                className="inline-flex h-14 items-center gap-2 rounded-full bg-signal px-7 text-base font-bold text-white transition-colors hover:bg-papier hover:text-encre"
              >
                <Download className="h-5 w-5" aria-hidden />
                {canNativeInstall ? "Installer l'application" : "Télécharger l'app"}
              </button>
              <Link
                href="/app"
                className="inline-flex h-14 items-center gap-2 rounded-full border border-papier/30 px-7 text-base font-semibold transition-colors hover:bg-papier hover:text-encre"
              >
                <Smartphone className="h-5 w-5" aria-hidden />
                Ouvrir l&apos;app
              </Link>
            </div>

            {showIosHelp ? (
              <p className="mt-4 text-sm text-papier/60">
                Sur iPhone : le bouton ouvre les instructions « Ajouter à l&apos;écran d&apos;accueil ».
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <Dialog.Root open={iosOpen} onOpenChange={setIosOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-encre/70 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-[81] w-[min(92vw,24rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-papier p-6 text-encre shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <Dialog.Title className="text-lg font-bold">Installer sur iPhone</Dialog.Title>
              <Dialog.Close className="rounded-full p-1 text-encre/50 hover:bg-encre/5" aria-label="Fermer">
                <X className="h-5 w-5" />
              </Dialog.Close>
            </div>
            <Dialog.Description asChild>
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm text-encre/80">
                <li>Ouvre d&apos;abord la page de l&apos;app (bouton ci-dessous).</li>
                <li>
                  Appuie sur <strong>Partager</strong> (icône carré avec flèche).
                </li>
                <li>
                  Choisis <strong>Sur l&apos;écran d&apos;accueil</strong>, puis Valider.
                </li>
              </ol>
            </Dialog.Description>
            <Link
              href="/app"
              className="mt-6 flex h-12 items-center justify-center rounded-full bg-encre text-sm font-bold text-papier"
            >
              Aller sur l&apos;app
            </Link>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}