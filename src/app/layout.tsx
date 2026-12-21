import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const display = localFont({
  src: "./fonts/BigShoulders.woff2",
  variable: "--font-bs",
  weight: "100 900",
  display: "swap",
  preload: true,
});

const serif = localFont({
  src: [
    { path: "./fonts/InstrumentSerif.woff2", weight: "400", style: "normal" },
    { path: "./fonts/InstrumentSerif-Italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-is",
  display: "swap",
});

const sans = localFont({
  src: "./fonts/InterTight.woff2",
  variable: "--font-it",
  weight: "100 900",
  display: "swap",
});

const typewriter = localFont({
  src: "./fonts/SpecialElite.woff2",
  variable: "--font-typewriter",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "BZ Family — Ensemble, faisons grandir notre quartier",
    template: "%s · BZ Family",
  },
  description: siteConfig.description,
  applicationName: "BZ Family",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "BZ Family",
    title: "BZ Family — Ensemble, faisons grandir notre quartier",
    description: siteConfig.description,
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  manifest: "/bz-app.webmanifest",
  appleWebApp: {
    capable: true,
    title: "BZ Family",
    statusBarStyle: "default",
  },
  icons: {
    apple: [{ url: "/images/pwa-512.png", sizes: "512x512", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0d0c0a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${display.variable} ${serif.variable} ${sans.variable} ${typewriter.variable}`}>
      <body className="min-h-dvh bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
