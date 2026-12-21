import type { Metadata } from "next";
import { PwaInstallGuide } from "@/components/pwa/PwaInstallGuide";

export const metadata: Metadata = {
  title: "Installer l'app",
  robots: { index: false },
};

export default function PwaInstallPage() {
  return (
    <div className="space-y-6 pb-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">
          Application
        </p>
        <h1 className="display mt-2 text-4xl leading-tight">Installer BZ Family</h1>
        <p className="mt-3 text-sm text-encre/70">
          L&apos;app s&apos;ajoute sur ton écran d&apos;accueil. Elle ouvre directement l&apos;agenda,
          les actus, les dons et le bénévolat.
        </p>
      </header>
      <PwaInstallGuide />
    </div>
  );
}