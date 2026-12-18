/**
 * ──────────────────────────────────────────────────────────────
 *  IMPACT, TRANSPARENCE & COLLECTE — FICHIER À COMPLÉTER
 * ──────────────────────────────────────────────────────────────
 * Tous les montants, pourcentages et équivalences ci-dessous sont
 * des EXEMPLES. Tant que IMPACT_IS_PLACEHOLDER vaut true, le site
 * affiche une mention « Données d'exemple » sur les blocs concernés.
 *
 * ➜ Remplacez les valeurs par les chiffres réels de l'association,
 *   puis passez IMPACT_IS_PLACEHOLDER à false.
 */
export const IMPACT_IS_PLACEHOLDER = true;

/* ─── Équivalences : ce que permet un don ───────────────────── */
export interface ImpactTier {
  amount: number;
  title: string;
  detail: string;
}

export const impactTiers: ImpactTier[] = [
  { amount: 15, title: "1 trousse complète", detail: "pour un enfant suivi à l'aide aux devoirs" },
  { amount: 40, title: "1 colis alimentaire", detail: "pour une famille pendant une semaine" },
  { amount: 120, title: "3 semaines d'équipement", detail: "ballons, chasubles et matériel pour les tournois" },
  { amount: 300, title: "1 trimestre d'ateliers", detail: "de français pour un groupe de mamans" },
  { amount: 1500, title: "1 tournoi complet", detail: "location de salle, arbitrage, goûter et lots" },
];

export function tierFor(amount: number): ImpactTier {
  let current = impactTiers[0];
  for (const t of impactTiers) if (amount >= t.amount) current = t;
  return current;
}

/* ─── Répartition des fonds (pour 100 € donnés) ─────────────── */
export interface FundsBucket {
  id: string;
  label: string;
  share: number; // en %
  color: string;
  description: string;
  items: { label: string; share: number }[];
  /** Lien vers un justificatif (PDF, rapport). Laisser vide si non publié. */
  proofUrl?: string;
  proofLabel?: string;
}

export const fundsBreakdown: FundsBucket[] = [
  {
    id: "terrain",
    label: "Actions de terrain",
    share: 72,
    color: "#FF4F1A",
    description: "Ce qui arrive directement aux familles et aux jeunes du quartier.",
    items: [
      { label: "Colis alimentaires", share: 30 },
      { label: "Sport & événements", share: 22 },
      { label: "Aide aux devoirs & ateliers", share: 20 },
    ],
  },
  {
    id: "logistique",
    label: "Logistique",
    share: 18,
    color: "#FFC23D",
    description: "Transport, stockage, matériel : ce qui rend les actions possibles.",
    items: [
      { label: "Transport & stockage", share: 10 },
      { label: "Matériel", share: 8 },
    ],
  },
  {
    id: "fonctionnement",
    label: "Fonctionnement",
    share: 10,
    color: "#F2EDE3",
    description: "Assurance, banque, outils : le minimum pour une gestion sérieuse.",
    items: [
      { label: "Assurance & banque", share: 6 },
      { label: "Outils & communication", share: 4 },
    ],
  },
];

/* ─── Micro-projets à financer ──────────────────────────────── */
export interface MicroProject {
  id: string;
  title: string;
  description: string;
  goal: number;
  raised: number;
  deadline?: string;
  imageUrl: string;
  tag: string;
}

export const microProjects: MicroProject[] = [
  {
    id: "maillots-tournoi",
    title: "Maillots & ballons du Tournoi Inter-Quartier",
    description: "Équiper les 16 équipes et offrir un souvenir à chaque joueur.",
    goal: 1800,
    raised: 1404,
    deadline: "2026-12-31",
    imageUrl: "/images/events/marche.jpg",
    tag: "Sport",
  },
  {
    id: "fournitures-devoirs",
    title: "Fournitures pour l'aide aux devoirs",
    description: "Cahiers, trousses, calculatrices et dictionnaires pour l'année.",
    goal: 900,
    raised: 410,
    imageUrl: "/images/news/scolaire.jpg",
    tag: "Éducation",
  },
  {
    id: "colis-hiver",
    title: "Colis d'hiver pour les familles",
    description: "Renforcer les distributions pendant les mois les plus durs.",
    goal: 3000,
    raised: 1260,
    imageUrl: "/images/events/cuisine.jpg",
    tag: "Solidarité",
  },
];

/* ─── Preuves de terrain (frise) ────────────────────────────── */
export interface ProofItem {
  date: string;
  place: string;
  title: string;
  metric?: string;
  text: string;
  imageUrl: string;
  /** Mini-rapport PDF (mettre le fichier dans /public/rapports/) */
  reportUrl?: string;
}

/** Ces jalons sont réels ; ajoutez les chiffres et rapports dès qu'ils sont prêts. */
export const proofTimeline: ProofItem[] = [
  {
    date: "Toute l'année",
    place: "Bourtzwiller",
    title: "Aide aux devoirs",
    text: "Des bénévoles accompagnent les enfants du quartier après l'école.",
    imageUrl: "/images/news/scolaire.jpg",
  },
  {
    date: "Toute l'année",
    place: "Bourtzwiller",
    title: "Colis alimentaires",
    text: "Préparés et distribués par les bénévoles aux familles qui en ont besoin.",
    imageUrl: "/images/events/cuisine.jpg",
  },
  {
    date: "2026",
    place: "Mulhouse",
    title: "Liga del Pueblo · Édition 2",
    metric: "2ᵉ édition",
    text: "Le tournoi de street football de BZ Family remet le quartier en mouvement.",
    imageUrl: "/images/gallery/8.jpg",
  },
  {
    date: "2026",
    place: "Mulhouse",
    title: "Bendo 2 Bandeja",
    metric: "Tournoi de padel",
    text: "Un tournoi de padel pour faire découvrir un nouveau sport aux habitants.",
    imageUrl: "/images/gallery/4.jpg",
  },
  {
    date: "31.12.2026",
    place: "Gymnase André Erbland",
    title: "Tournoi Inter-Quartier",
    metric: "16 équipes · 16-18 ans",
    text: "Foot en salle entre quartiers, avec la Ville de Mulhouse et l'État.",
    imageUrl: "/images/events/marche.jpg",
  },
  {
    date: "31.12.2026",
    place: "Salle de la Doller",
    title: "Soirée du Nouvel An",
    metric: "Gratuit · ouvert à tous",
    text: "Repas, animations enfants et musique avec le CSC Pax.",
    imageUrl: "/images/gallery/1.jpg",
  },
];

/* ─── Carte du quartier (plan schématique, non à l'échelle) ─── */
export interface MapPin {
  id: string;
  label: string;
  kind: string;
  x: number; // 0-100 (% de la largeur du plan)
  y: number; // 0-100 (% de la hauteur du plan)
  text: string;
  facts: string[];
}

export const mapPins: MapPin[] = [
  {
    id: "bourtzwiller",
    label: "Bourtzwiller",
    kind: "Le QG",
    x: 47,
    y: 30,
    text: "Le quartier où tout a commencé, et où se déroulent les actions à l'année.",
    facts: ["Aide aux devoirs", "Ateliers de français", "Colis alimentaires"],
  },
  {
    id: "csc-pax",
    label: "CSC Pax",
    kind: "Partenaire",
    x: 58,
    y: 40,
    text: "Le centre socio-culturel de Bourtzwiller, partenaire de proximité.",
    facts: ["Co-organisateur de la Soirée du Nouvel An"],
  },
  {
    id: "erbland",
    label: "Gymnase André Erbland",
    kind: "Sport",
    x: 34,
    y: 62,
    text: "Le terrain du Tournoi Inter-Quartier 2026.",
    facts: ["31 décembre 2026", "16 équipes · 16-18 ans"],
  },
  {
    id: "doller",
    label: "Salle de la Doller",
    kind: "Événement",
    x: 62,
    y: 74,
    text: "La salle de la grande Soirée du Nouvel An en famille.",
    facts: ["31 décembre 2026 · dès 19h", "Gratuit, ouvert à tous"],
  },
];

/* ─── Fiscalité (France, dons 2026) ─────────────────────────── */
export const fiscal = {
  /** Particuliers : réduction d'impôt de droit commun */
  individualRate: 0.66,
  /**
   * Particuliers : taux majoré « loi Coluche » (aide gratuite aux personnes
   * en difficulté : repas, soins, logement), dans la limite de 2 000 €/an.
   * À n'activer que si l'association y est éligible.
   */
  coluche: { enabled: false, rate: 0.75, ceiling: 2000 },
  /** Entreprises : mécénat, 60 % du don (plafonds légaux) */
  corporateRate: 0.6,
};

export function costAfterTax(amount: number): { reduction: number; cost: number; rate: number } {
  if (fiscal.coluche.enabled) {
    const majored = Math.min(amount, fiscal.coluche.ceiling);
    const rest = Math.max(0, amount - fiscal.coluche.ceiling);
    const reduction = majored * fiscal.coluche.rate + rest * fiscal.individualRate;
    return { reduction, cost: amount - reduction, rate: reduction / amount };
  }
  const reduction = amount * fiscal.individualRate;
  return { reduction, cost: amount - reduction, rate: fiscal.individualRate };
}

/* ─── Chiffres clés ─────────────────────────────────────────── */
export const keyFigures = [
  { value: 5000, suffix: "+", label: "personnes touchées par nos actions" },
  { value: 16, suffix: "", label: "équipes au Tournoi Inter-Quartier" },
  { value: 5, suffix: "", label: "actions menées toute l'année" },
  { value: 2, suffix: "", label: "éditions de la Liga del Pueblo" },
];

/* ─── Mécénat : paliers et contreparties (à valider) ──────────
   Rappel : en mécénat, les contreparties doivent rester nettement
   disproportionnées par rapport au don (en pratique ≤ 25 %). */
export const mecenatTiers = [
  {
    min: 500,
    name: "Soutien",
    perks: ["Logo sur le mur des soutiens du site", "Reçu fiscal (si éligible)", "Bilan annuel de nos actions"],
  },
  {
    min: 2500,
    name: "Partenaire",
    perks: ["Tout le palier Soutien", "Mention sur les supports d'un événement", "Visite d'une action sur le terrain"],
  },
  {
    min: 10000,
    name: "Grand partenaire",
    perks: ["Tout le palier Partenaire", "Rapport d'impact dédié à votre soutien", "Présence lors d'un tournoi ou d'une soirée", "Contenu RSE prêt à partager"],
  },
];

export const companyTypes = [
  { id: "tpe", label: "TPE / commerce local" },
  { id: "pme", label: "PME" },
  { id: "eti", label: "ETI / grand groupe" },
  { id: "fondation", label: "Fondation" },
] as const;
