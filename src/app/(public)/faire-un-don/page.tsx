import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { HelloAssoDonLightCard } from "@/components/helloasso/HelloAssoDonLightCard";
import { HelloAssoDonSection } from "@/components/helloasso/HelloAssoDonSection";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { Magnetic } from "@/components/motion/Magnetic";
import { ImpactSimulator } from "@/components/home/ImpactSimulator";
import { MicroProjects } from "@/components/home/MicroProjects";
import { FundsFlow } from "@/components/home/FundsFlow";
import { LivingLedger } from "@/components/home/LivingLedger";
import { siteConfig } from "@/lib/site";
import { paymentProviderPublicLabel } from "@/lib/payments/provider";

export const metadata: Metadata = {
  title: "Faire un don",
  description:
    "Soutenez BZ Family : don ponctuel ou mensuel, fléché sur un projet. Simulateur de réduction d'impôt, répartition des fonds transparente.",
  alternates: { canonical: "/faire-un-don" },
};

const paymentLabel = paymentProviderPublicLabel();

const FAQ = [
  {
    q: "Mon paiement est-il sécurisé ?",
    a: `Oui. Le paiement est traité par ${paymentLabel}. Nous ne voyons jamais vos coordonnées bancaires.`,
  },
  {
    q: "Puis-je arrêter un don mensuel ?",
    a: `À tout moment, sans justification : il suffit de nous écrire à ${siteConfig.email}.`,
  },
  {
    q: "Ai-je droit à une réduction d'impôt ?",
    a: siteConfig.legal.taxReceipts
      ? "Oui : vous recevez un reçu fiscal qui vous permet de déduire 66 % de votre don (60 % pour une entreprise)."
      : "La réduction d'impôt n'est possible qu'avec un reçu fiscal délivré par l'association. Écrivez-nous pour savoir si votre don y ouvre droit.",
  },
  {
    q: "Mon nom sera-t-il affiché ?",
    a: "Sur le formulaire HelloAsso, c'est vous qui choisissez. Le Grand Livre du site peut ne pas afficher automatiquement les dons passés uniquement via ce formulaire.",
  },
  {
    q: "Je préfère donner autrement",
    a: `Virement, espèces, dons en nature (fournitures, denrées, matériel sportif) : écrivez-nous à ${siteConfig.email}.`,
  },
];

export default function DonatePage() {
  return (
    <>
      <PageHero
        kicker="Faire un don"
        title="Ton don,"
        accent="notre quartier."
        intro="Ponctuel ou mensuel, libre ou fléché sur un projet : chaque euro reste dans le quartier et finance des actions concrètes."
      >
        <Magnetic>
          <DonateButton className="inline-flex h-16 items-center gap-3 rounded-full bg-signal px-8 text-base font-bold text-white transition-colors hover:bg-encre hover:text-papier">
            Donner maintenant <ArrowUpRight className="h-5 w-5" />
          </DonateButton>
        </Magnetic>
      </PageHero>
      <section id="donner" className="section-padding scroll-mt-28">
        <div className="container-bz">
          <header className="mx-auto mb-10 max-w-2xl text-center">
            <p className="kicker">Paiement HelloAsso</p>
            <h2 className="display mt-4 text-3xl">Choisis ton formulaire</h2>
            <p className="mt-3 text-encre/70">
              Don rapide à gauche (ou au-dessus sur mobile) ou formulaire complet à droite — paiement sécurisé
              par HelloAsso.
            </p>
          </header>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div id="don-rapide" className="scroll-mt-28 lg:sticky lg:top-28 lg:col-span-4">
              <HelloAssoDonLightCard title="Don rapide" />
            </div>
            <div className="lg:col-span-8">
              <HelloAssoDonSection variant="full" id="" showIntro embedded />
            </div>
          </div>
        </div>
      </section>
      <ImpactSimulator />
      <MicroProjects />
      <FundsFlow id="transparence" />
      <LivingLedger />
      <section className="section-padding">
        <div className="container-bz grid gap-12 lg:grid-cols-12">
          <h2 className="display text-display-sm lg:col-span-4">Questions fréquentes</h2>
          <div className="divide-y divide-encre/10 border-y border-encre/10 lg:col-span-7 lg:col-start-6">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-semibold">
                  {f.q}
                  <span className="text-2xl transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 max-w-2xl text-encre/65">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
