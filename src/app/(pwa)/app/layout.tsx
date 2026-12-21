import type { Metadata, Viewport } from "next";
import { DonateProvider } from "@/components/experience/DonationDrawer";
import { PwaBottomNav } from "@/components/pwa/PwaBottomNav";
import { PwaHeader } from "@/components/pwa/PwaHeader";
import { Suspense } from "react";
import { PwaInstallFromQuery } from "@/components/pwa/PwaInstallFromQuery";
import { PwaServiceWorker } from "@/components/pwa/PwaServiceWorker";

export const metadata: Metadata = {
  title: {
    default: "BZ Family — L'essentiel",
    template: "%s · BZ Family App",
  },
  description:
    "Événements, actualités, faire un don et devenir bénévole avec BZ Family.",
  manifest: "/bz-app.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "BZ Family",
  },
  icons: {
    apple: "/images/logo-192.png",
  },
  alternates: { canonical: "/app" },
};

export const viewport: Viewport = {
  themeColor: "#0d0c0a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function PwaAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <DonateProvider>
      <div className="min-h-dvh bg-papier text-encre">
        <PwaServiceWorker />
        <Suspense fallback={null}>
          <PwaInstallFromQuery />
        </Suspense>
        <PwaHeader />
        <main
          className="mx-auto max-w-lg px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-4"
          id="contenu"
        >
          {children}
        </main>
        <PwaBottomNav />
      </div>
    </DonateProvider>
  );
}