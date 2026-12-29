import type { Metadata } from "next";
import Link from "next/link";
import { HelloAssoDonSection } from "@/components/helloasso/HelloAssoDonSection";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { MicroProjects } from "@/components/home/MicroProjects";
import { siteConfig } from "@/lib/site";
import { paymentProviderPublicLabel } from "@/lib/payments/provider";

export const metadata: Metadata = {
  title: "Faire un don",
};

const paymentLabel = paymentProviderPublicLabel();

const FAQ = [
  {
    q: "Paiement sécurisé ?",
    a: `Oui, via ${paymentLabel}. Nous ne stockons pas vos coordonnées bancaires.`,
  },
  {
    q: "Don mensuel",
    a: `Vous pouvez arrêter à tout moment en nous écrivant à ${siteConfig.email}.`,
  },
  {
    q: "Autre façon de donner",
    a: `Virement ou don en nature : ${siteConfig.email}`,
  },
];

export default function PwaDonPage() {
  return (
    <div className="space-y-8 pb-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">Soutien</p>
        <h2 className="display mt-2 text-4xl">
          Ton don, <span className="serif-accent text-signal-deep">notre quartier</span>
        </h2>
        <p className="mt-3 text-sm text-encre/70">
          Ponctuel ou mensuel, libre ou fléché sur un micro-projet. Chaque euro finance des actions
          concrètes à Bourtzwiller.
        </p>
      </div>

      <DonateButton className="flex h-14 w-full items-center justify-center rounded-full bg-signal text-base font-bold text-white">
        Aller au formulaire
      </DonateButton>

      <HelloAssoDonSection variant="full" id="donner" showIntro={false} />

      <MicroProjects />

      <section className="rounded-2xl border border-encre/10 p-4">
        <h3 className="font-bold">Transparence</h3>
        <p className="mt-2 text-sm text-encre/65">
          Voir la répartition des fonds et le Grand Livre des dons sur la version complète du site.
        </p>
        <Link href="/faire-un-don#transparence" className="mt-3 inline-block text-sm font-semibold text-signal-deep">
          Où va l&apos;argent →
        </Link>
      </section>

      <section>
        <h3 className="text-sm font-bold">Questions fréquentes</h3>
        <ul className="mt-3 divide-y divide-encre/10 border-y border-encre/10">
          {FAQ.map((f) => (
            <li key={f.q} className="py-4">
              <p className="font-semibold">{f.q}</p>
              <p className="mt-1 text-sm text-encre/65">{f.a}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}