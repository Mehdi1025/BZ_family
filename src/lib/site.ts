/**
 * Configuration publique du site BZ Family.
 * ⚠️ Les champs marqués « À COMPLÉTER » doivent être renseignés avec
 * les informations officielles de l'association avant la mise en ligne.
 */
export const siteConfig = {
  name: "BZ Family",
  slogan: "Ensemble, faisons grandir notre quartier.",
  description:
    "BZ Family, association de quartier à Bourtzwiller (Mulhouse) : aide aux devoirs, accompagnement des jeunes, ateliers de français, colis alimentaires et événements sportifs.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.bzfamily.fr").replace(/\/$/, ""),
  /** À COMPLÉTER : adresse e-mail officielle de contact */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@bzfamily.fr",
  /** À COMPLÉTER : téléphone (laisser vide pour le masquer) */
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "",
  neighborhood: "Bourtzwiller",
  city: "Mulhouse",
  postalCode: "68200",
  region: "Haut-Rhin, Alsace",
  /** À COMPLÉTER : adresse postale exacte du siège */
  address: "Quartier de Bourtzwiller, 68200 Mulhouse",
  legal: {
    form: "Association loi 1901",
    /** À COMPLÉTER : numéro RNA (W68…) */
    rna: "",
    /** À COMPLÉTER : SIRET si l'association en a un */
    siret: "",
    /** À COMPLÉTER : directeur·rice de la publication */
    publisher: "",
    /**
     * Mettre à true UNIQUEMENT si l'association est habilitée à délivrer
     * des reçus fiscaux (intérêt général / rescrit fiscal).
     */
    taxReceipts: false,
  },
  social: {
    instagram: { handle: "@bzfamily68", url: "https://www.instagram.com/bzfamily68/" },
    snapchat: { handle: "@bzfamily", url: "https://www.snapchat.com/add/bzfamily" },
  },
} as const;

export const navLinks = [
  { href: "/a-propos", label: "L'asso" },
  { href: "/nos-actions", label: "Actions" },
  { href: "/evenements", label: "Agenda" },
  { href: "/actualites", label: "Actus" },
  { href: "/galerie", label: "Galerie" },
  { href: "/partenaires", label: "Mécénat" },
  { href: "/contact", label: "Contact" },
] as const;
