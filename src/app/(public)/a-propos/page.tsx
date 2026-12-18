import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/shared/PageHero";
import { CtaBand } from "@/components/shared/CtaBand";
import { Reveal } from "@/components/motion/Reveal";
import { LineReveal } from "@/components/motion/LineReveal";
import { KeyFigures } from "@/components/home/KeyFigures";
import { ProofTimeline } from "@/components/home/ProofTimeline";
import { QuartierMap } from "@/components/home/QuartierMap";
import { aboutTimeline, aboutValues, IMG } from "@/lib/content/fallback";

export const metadata: Metadata = {
  title: "L'association",
  description:
    "BZ Family, association de quartier de Bourtzwiller à Mulhouse : notre histoire, nos valeurs, nos preuves sur le terrain.",
  alternates: { canonical: "/a-propos" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        kicker="L'association"
        title="Nés ici."
        accent="Engagés ici."
        intro="BZ Family est une association de quartier créée par des habitants de Bourtzwiller, à Mulhouse. Notre conviction : personne ne connaît mieux un quartier que ceux qui y vivent."
        image={IMG.hero}
        imageAlt="Habitants de Bourtzwiller réunis"
      />

      <section className="section-padding">
        <div className="container-bz grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="kicker">Notre slogan</p>
            <p className="display mt-6 text-[clamp(2.6rem,5vw,5rem)]">
              Ensemble, faisons grandir <span className="serif-accent text-signal-deep">notre quartier.</span>
            </p>
          </div>
          <div className="space-y-6 text-lg leading-relaxed text-encre/70 lg:col-span-6 lg:col-start-7">
            <p>
              Tout part d&apos;un constat simple : les besoins du quartier sont réels, et les habitants ont l&apos;énergie
              pour y répondre. BZ Family donne un cadre à cette énergie.
            </p>
            <p>
              Aide aux devoirs, accompagnement des jeunes, ateliers de français pour les mamans, colis alimentaires : les
              actions du quotidien. Liga del Pueblo, Bendo 2 Bandeja, Tournoi Inter-Quartier : les moments qui
              rassemblent tout le monde.
            </p>
            <p>
              Plus de <strong className="text-encre">5 000 personnes</strong> ont déjà été touchées par nos actions.
            </p>
          </div>
        </div>
      </section>

      <KeyFigures />

      <section className="section-padding">
        <div className="container-bz">
          <p className="kicker">Nos valeurs</p>
          <LineReveal className="display mt-6 text-display-md" lines={["Ce qui nous", <span key="v" className="serif-accent text-signal-deep">tient ensemble.</span>]} />
          <div className="mt-14 grid gap-px overflow-hidden rounded-[28px] border border-encre/10 bg-encre/10 sm:grid-cols-2 lg:grid-cols-4">
            {aboutValues.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.06} className="bg-papier p-8">
                <span className="display text-5xl text-signal-deep">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display mt-8 text-4xl">{v.title}</h3>
                <p className="mt-3 text-encre/65">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-encre text-papier">
        <div className="container-bz grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="kicker text-papier/70">Notre parcours</p>
            <LineReveal className="display mt-6 text-display-md" lines={["Pas à pas,", <span key="p" className="serif-accent text-signal">ensemble.</span>]} />
            <div className="relative mt-10 hidden aspect-[4/5] overflow-hidden rounded-[24px] lg:block">
              <Image src={IMG.equipe} alt="L'équipe de BZ Family" fill sizes="40vw" className="photo object-cover" />
            </div>
          </div>
          <ol className="lg:col-span-6 lg:col-start-7">
            {aboutTimeline.map((t) => (
              <Reveal as="li" key={t.title} className="grid grid-cols-[7rem_1fr] gap-6 border-t border-papier/10 py-8 sm:grid-cols-[9rem_1fr]">
                <span className="display text-2xl text-signal sm:text-3xl">{t.year}</span>
                <div>
                  <h3 className="display text-3xl sm:text-4xl">{t.title}</h3>
                  <p className="mt-2 text-papier/65">{t.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <div id="preuves">
        <ProofTimeline />
      </div>
      <QuartierMap />
      <CtaBand />
    </>
  );
}
