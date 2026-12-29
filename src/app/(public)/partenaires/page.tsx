import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { MecenatGenerator } from "@/components/home/MecenatGenerator";
import { SponsorWall } from "@/components/home/SponsorWall";
import { FundsFlow } from "@/components/home/FundsFlow";
import { Reveal } from "@/components/motion/Reveal";
import { HelloAssoDonLightCard } from "@/components/helloasso/HelloAssoDonLightCard";
import { getActions, getPartners } from "@/lib/content/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Mécénat & partenaires",
  description:
    "Entreprises, fondations, institutions : soutenez BZ Family à Mulhouse. Dossier mécénat personnalisé, réduction d'impôt de 60 %, impact mesurable.",
  alternates: { canonical: "/partenaires" },
};

const WHY = [
  { title: "Un impact visible", text: "Des actions concrètes, dans un quartier précis, avec des preuves datées." },
  { title: "Un ancrage local", text: "Vos équipes, vos clients et vos futurs talents vivent ici." },
  { title: "Un partenaire sérieux", text: "Répartition des fonds publiée, justificatifs sur demande, bilan annuel." },
];

export default async function PartnersPage() {
  const [partners, actions] = await Promise.all([getPartners(), getActions()]);
  return (
    <>
      <PageHero
        kicker="Mécénat & partenariats"
        title="Investissez"
        accent="dans le quartier."
        intro="Entreprises, fondations, institutions : votre soutien devient des actions mesurables à Bourtzwiller. Et votre engagement RSE, une histoire vraie à raconter."
      />
      <section className="container-bz pb-10">
        <div className="grid gap-px overflow-hidden rounded-[28px] border border-encre/10 bg-encre/10 md:grid-cols-3">
          {WHY.map((w, i) => (
            <Reveal key={w.title} delay={i * 0.06} className="bg-papier p-8">
              <p className="display text-5xl text-signal-deep">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="display mt-6 text-4xl">{w.title}</h2>
              <p className="mt-3 text-encre/65">{w.text}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="container-bz pb-12">
        <div className="mx-auto max-w-md">
          <HelloAssoDonLightCard title="Don particulier · HelloAsso" />
        </div>
      </section>
      <MecenatGenerator actions={actions} />
      <FundsFlow />
      <SponsorWall partners={partners} />
    </>
  );
}
