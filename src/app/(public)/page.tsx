import type { Metadata } from "next";
import { OrbitHero } from "@/components/ui/orbit-hero";
import { HeroReveal } from "@/components/home/HeroReveal";
import { ImpactScroller } from "@/components/home/ImpactScroller";
import { Manifesto } from "@/components/home/Manifesto";
import { BzScrollComic } from "@/components/ui/bz-scroll-comic";
import { ActionsStack } from "@/components/home/ActionsStack";
import { KeyFigures } from "@/components/home/KeyFigures";
import { Agenda } from "@/components/home/Agenda";
import { ProofTicker } from "@/components/home/ProofTicker";
import { FundsFlow } from "@/components/home/FundsFlow";
import { Spotlight } from "@/components/home/Spotlight";
import { MicroProjects } from "@/components/home/MicroProjects";
import { ImpactSimulator } from "@/components/home/ImpactSimulator";
import { LivingLedger } from "@/components/home/LivingLedger";
import { SponsorWall } from "@/components/home/SponsorWall";
import { NewsList } from "@/components/home/NewsList";
import { Synthesis } from "@/components/home/Synthesis";
import { Marquee } from "@/components/motion/Marquee";
import { FloatingDonate } from "@/components/experience/FloatingDonate";
import { PwaInstallPoster } from "@/components/pwa/PwaInstallPoster";
import { ViewMode } from "@/components/experience/ViewMode";
import { getActions, getArticles, getEvents, getPartners, splitEvents } from "@/lib/content/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: "BZ Family — Ensemble, faisons grandir notre quartier" },
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [actions, events, articles, partners] = await Promise.all([
    getActions(),
    getEvents(),
    getArticles(),
    getPartners(),
  ]);
  const { upcoming } = splitEvents(events);

  const editorial = (
    <>
      <OrbitHero />
      <HeroReveal />
      <div className="border-y border-encre/10 py-5">
        <Marquee
          className="display text-4xl sm:text-5xl"
          items={actions.map((a) => a.title).concat(["Liga del Pueblo", "Bendo 2 Bandeja", "Bourtzwiller"])}
        />
      </div>
      <Manifesto />
      <BzScrollComic />
      <ImpactScroller />
      <ActionsStack actions={actions} />
      <KeyFigures />
      <Agenda events={upcoming} />
      <ProofTicker />
      <FundsFlow />
      <Spotlight />
      <MicroProjects />
      <ImpactSimulator />
      <LivingLedger />
      <SponsorWall partners={partners} />
      <NewsList articles={articles} />
      <PwaInstallPoster />
      <FloatingDonate />
    </>
  );

  return (
    <ViewMode
      editorial={editorial}
      synthese={<Synthesis actions={actions} events={upcoming} partners={partners} />}
    />
  );
}
