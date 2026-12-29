import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/shared/LegalPage";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales du site de BZ Family : éditeur, hébergement, propriété intellectuelle.",
  alternates: { canonical: "/mentions-legales" },
};

const todo = <em className="text-signal-deep">à compléter</em>;

export default function LegalNoticePage() {
  const l = siteConfig.legal;
  const rows: [string, React.ReactNode][] = [
    ["Éditeur", "Association BZ Family"],
    ["Forme juridique", l.form],
    ["Siège", siteConfig.address],
    ["E-mail", <a key="m" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>],
    ["Numéro RNA", l.rna || todo],
    ["SIRET", l.siret || "Non applicable"],
    ["Directeur·rice de la publication", l.publisher || todo],
  ];
  return (
    <LegalPage
      kicker="Cadre juridique"
      title="Mentions légales"
      intro="Les informations légales relatives au site de BZ Family et à son éditeur."
      sections={[
        {
          title: "Éditeur du site",
          body: (
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-encre/45">{k}</dt>
                  <dd className="mt-1 font-medium text-encre">{v}</dd>
                </div>
              ))}
            </dl>
          ),
        },
        {
          title: "Hébergement",
          body: <p>Hébergeur : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com. Base de données : Supabase.</p>,
        },
        {
          title: "Propriété intellectuelle",
          body: (
            <p>
              Les textes, photos, logos et éléments graphiques publiés sur ce site appartiennent à BZ Family ou à leurs
              auteurs. Toute reproduction nécessite une autorisation préalable.
            </p>
          ),
        },
        {
          title: "Responsabilité",
          body: (
            <p>
              BZ Family s&apos;efforce de publier des informations exactes et à jour, sans pouvoir garantir l&apos;absence
              totale d&apos;erreur ou d&apos;indisponibilité du site.
            </p>
          ),
        },
        {
          title: "Données personnelles",
          body: (
            <p>
              Les informations transmises via les formulaires servent uniquement à traiter votre demande. Voir la{" "}
              <Link href="/politique-confidentialite">politique de confidentialité</Link>.
            </p>
          ),
        },
        {
          title: "Paiement des dons",
          body: (
            <p>
              Les dons en ligne sont collectés via la plateforme HelloAsso (HelloAsso, prestataire de paiement agréé
              pour les associations). BZ Family ne collecte ni ne stocke vos coordonnées bancaires.
            </p>
          ),
        },
      ]}
    />
  );
}
