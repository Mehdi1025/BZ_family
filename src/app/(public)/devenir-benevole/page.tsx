import type { Metadata } from "next";
import { VolunteerForm } from "@/components/forms/VolunteerForm";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { IMG } from "@/lib/content/fallback";

export const metadata: Metadata = {
  title: "Devenir bénévole",
  description: "Donne un peu de ton temps à BZ Family : aide aux devoirs, ateliers, colis, événements sportifs.",
  alternates: { canonical: "/devenir-benevole" },
};

const ROLES = [
  { title: "Aide aux devoirs", text: "Une ou deux soirées par semaine pour accompagner les enfants." },
  { title: "Ateliers de français", text: "Animer ou co-animer un atelier avec les mamans du quartier." },
  { title: "Colis alimentaires", text: "Collecte, tri, préparation et distribution." },
  { title: "Événements & sport", text: "Organisation, arbitrage, accueil, logistique des tournois et soirées." },
  { title: "Compétences", text: "Graphisme, vidéo, compta, juridique : ton métier peut servir." },
  { title: "Mentorat", text: "Partager ton parcours avec un jeune qui cherche sa voie." },
];

export default function VolunteerPage() {
  return (
    <>
      <PageHero
        kicker="Bénévolat"
        title="Un peu de temps,"
        accent="beaucoup d'impact."
        intro="Pas besoin d'être expert : il faut juste avoir envie. Tu choisis ce que tu fais et quand tu le fais."
        image={IMG.equipe}
        imageAlt="Bénévoles de BZ Family"
      />
      <section className="section-padding">
        <div className="container-bz">
          <p className="kicker">Ce que tu peux faire</p>
          <div className="mt-10 grid gap-px overflow-hidden rounded-[28px] border border-encre/10 bg-encre/10 sm:grid-cols-2 lg:grid-cols-3">
            {ROLES.map((r, i) => (
              <Reveal key={r.title} delay={(i % 3) * 0.05} className="bg-papier p-8">
                <span className="text-sm font-semibold tabular-nums text-signal-deep">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="display mt-6 text-4xl">{r.title}</h2>
                <p className="mt-3 text-encre/65">{r.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section id="candidature" className="bg-encre py-24 text-papier lg:py-32">
        <div className="container-bz grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="kicker text-papier/70">Candidature</p>
            <h2 className="display mt-6 text-display-sm">
              Rejoins <span className="serif-accent text-signal">la family.</span>
            </h2>
            <p className="mt-6 text-papier/65">On te recontacte rapidement pour faire connaissance, sans engagement.</p>
          </div>
          <div className="rounded-[28px] bg-papier p-6 text-encre sm:p-10 lg:col-span-7 lg:col-start-6">
            <VolunteerForm />
          </div>
        </div>
      </section>
    </>
  );
}
