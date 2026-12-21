import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/experience/SmoothScroll";
import { ContextCursor } from "@/components/experience/ContextCursor";
import { ScrollProgress } from "@/components/experience/ScrollProgress";
import { DonateProvider } from "@/components/experience/DonationDrawer";
import { PwaInstallBanner } from "@/components/pwa/PwaInstallBanner";
import { PwaServiceWorker } from "@/components/pwa/PwaServiceWorker";
import { siteConfig } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: siteConfig.name,
  slogan: siteConfig.slogan,
  url: siteConfig.url,
  email: siteConfig.email,
  logo: `${siteConfig.url}/images/logo-bz-family.png`,
  address: {
    "@type": "PostalAddress",
    addressLocality: siteConfig.city,
    postalCode: siteConfig.postalCode,
    addressRegion: "Grand Est",
    addressCountry: "FR",
  },
  sameAs: [siteConfig.social.instagram.url, siteConfig.social.snapchat.url],
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <DonateProvider>
      <PwaServiceWorker />
      <PwaInstallBanner />
      <a
        href="#contenu"
        className="sr-only z-[90] rounded-full bg-encre px-5 py-3 text-papier focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Aller au contenu
      </a>
      <SmoothScroll />
      <ScrollProgress />
      <ContextCursor />
      <Header />
      <main id="contenu" className="relative">
        {children}
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </DonateProvider>
  );
}
