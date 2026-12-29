import type { Metadata } from "next";
import { LegalPage } from "@/components/shared/LegalPage";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Données collectées, finalités, conservation et droits RGPD sur le site de BZ Family.",
  alternates: { canonical: "/politique-confidentialite" },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      kicker="Vos données"
      title="Confidentialité"
      intro="Ce que nous collectons, pourquoi, combien de temps, et comment exercer vos droits."
      sections={[
        {
          title: "Responsable du traitement",
          body: <p>L&apos;association BZ Family. Contact : <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.</p>,
        },
        {
          title: "Données collectées",
          body: (
            <ul className="list-disc space-y-1 pl-5">
              <li>Contact et newsletter : nom, e-mail, message.</li>
              <li>Bénévolat : nom, e-mail, téléphone, disponibilités, compétences, motivation.</li>
              <li>Inscriptions aux événements : nom, e-mail, téléphone.</li>
              <li>
                Dons : nom, e-mail, montant, projet choisi. Le paiement est traité par HelloAsso : nous ne voyons
                jamais vos coordonnées bancaires.
              </li>
            </ul>
          ),
        },
        {
          title: "Le Grand Livre des dons",
          body: (
            <p>
              Le registre public n&apos;affiche que le montant, la date et le projet de chaque don payé en ligne. Votre
              prénom n&apos;y apparaît que si vous avez coché la case correspondante. Votre e-mail et votre nom complet ne
              sont jamais publiés.
            </p>
          ),
        },
        {
          title: "Finalités et base légale",
          body: (
            <p>
              Répondre à vos demandes, organiser les actions, gérer les inscriptions et les dons. Base légale : votre
              consentement, l&apos;exécution de votre demande ou nos obligations légales (comptabilité des dons).
            </p>
          ),
        },
        {
          title: "Durée de conservation",
          body: (
            <p>
              Messages : le temps du suivi de la demande, puis 1 an maximum. Candidatures bénévoles : 2 ans. Données de
              dons : durée légale de conservation comptable (10 ans).
            </p>
          ),
        },
        {
          title: "Destinataires",
          body: (
            <p>
              Les membres habilités de BZ Family et nos prestataires techniques : Vercel (hébergement), Resend
              (e-mails), HelloAsso (paiement des dons), hébergeur de base de données (PostgreSQL). Vos données ne sont
              jamais vendues.
            </p>
          ),
        },
        {
          title: "Vos droits",
          body: (
            <p>
              Accès, rectification, effacement, limitation, opposition, portabilité : écrivez à{" "}
              <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>. Vous pouvez aussi saisir la CNIL (cnil.fr).
            </p>
          ),
        },
        {
          title: "Cookies",
          body: <p>Le site n&apos;utilise que des cookies techniques nécessaires (session d&apos;administration, préférence d&apos;affichage). Aucun cookie publicitaire.</p>,
        },
      ]}
    />
  );
}
