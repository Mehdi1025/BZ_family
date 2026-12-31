/**
 * Contenus de secours : affichés quand la base de données n'est pas
 * configurée, injoignable ou vide. Dès que le back-office contient des
 * données, ce sont elles qui s'affichent.
 *
 * Les photos sont des visuels provisoires : remplacez-les par de vraies
 * photos de l'association (mêmes chemins dans /public/images).
 */
import type {
  ActionItem,
  ArticleItem,
  EventItem,
  GalleryItem,
  PartnerItem,
} from "./types";

export const IMG = {
  hero: "/images/hero.jpg",
  about: "/images/gallery/9.jpg",
  devoirs: "/images/news/scolaire.jpg",
  jeunes: "/images/gallery/8.jpg",
  francais: "/images/gallery/2.jpg",
  colis: "/images/events/cuisine.jpg",
  sport: "/images/events/marche.jpg",
  fete: "/images/gallery/1.jpg",
  forum: "/images/events/forum.jpg",
  equipe: "/images/gallery/9.jpg",
} as const;

export const fallbackActions: ActionItem[] = [
  {
    slug: "aide-aux-devoirs",
    label: "Éducation",
    title: "Aide aux devoirs",
    summary:
      "Un cadre calme et bienveillant pour faire ses devoirs, reprendre les bases et reprendre confiance.",
    imageUrl: IMG.devoirs,
    metric: "Du primaire au lycée",
    schedule: "En semaine, après l'école",
    paragraphs: [
      "L'aide aux devoirs est l'un des piliers de BZ Family. Après l'école, les enfants du quartier trouvent un espace calme, encadré par des bénévoles, pour avancer sur leurs devoirs et consolider ce qu'ils ont vu en classe.",
      "Le but n'est pas seulement de finir un exercice : c'est de redonner confiance, de créer de bonnes habitudes et de montrer à chaque enfant qu'il est capable.",
      "Les parents sont associés à la démarche. L'équipe reste disponible pour échanger avec eux et orienter si besoin.",
    ],
  },
  {
    slug: "accompagnement-des-jeunes",
    label: "Jeunesse",
    title: "Accompagnement des jeunes",
    summary:
      "Écoute, orientation, projets : on accompagne les jeunes du quartier vers ce qu'ils veulent construire.",
    imageUrl: IMG.jeunes,
    metric: "Projets, orientation, écoute",
    paragraphs: [
      "BZ Family accompagne les jeunes de Bourtzwiller dans leurs projets : scolarité, orientation, premières démarches, envies d'entreprendre ou de s'engager.",
      "L'association s'appuie sur des grands frères et grandes sœurs du quartier, des bénévoles et des partenaires pour ouvrir des portes et montrer des parcours possibles.",
      "Les événements sportifs comme la Liga del Pueblo sont aussi des moments où les jeunes prennent des responsabilités : organisation, arbitrage, communication.",
    ],
  },
  {
    slug: "ateliers-de-francais",
    label: "Inclusion",
    title: "Ateliers de français pour les mamans",
    summary:
      "Apprendre le français entre mamans, à son rythme, pour gagner en autonomie au quotidien.",
    imageUrl: IMG.francais,
    metric: "Oral, écrit, vie quotidienne",
    paragraphs: [
      "Les ateliers de français s'adressent aux mamans du quartier qui souhaitent progresser à l'oral comme à l'écrit, dans un cadre convivial et sans jugement.",
      "On y travaille les situations concrètes : rendez-vous à l'école, démarches administratives, santé, courses. Chaque progrès compte.",
      "Ces ateliers créent aussi du lien : on s'entraide, on partage, et on sort de l'isolement.",
    ],
  },
  {
    slug: "colis-alimentaires",
    label: "Solidarité",
    title: "Colis alimentaires",
    summary:
      "Des colis préparés et distribués par les bénévoles pour soutenir les familles qui traversent une période difficile.",
    imageUrl: IMG.colis,
    metric: "Distribués par les bénévoles",
    paragraphs: [
      "Les colis alimentaires répondent à une urgence simple : permettre aux familles de traverser une période compliquée dignement.",
      "Les bénévoles collectent, trient, préparent et distribuent. La distribution est aussi un moment d'écoute qui permet de repérer d'autres besoins.",
      "Chaque don permet de remplir plus de colis et d'agir plus vite, au plus près des familles.",
    ],
  },
  {
    slug: "sport-et-evenements",
    label: "Sport",
    title: "Sport & événements",
    summary:
      "Liga del Pueblo, Bendo 2 Bandeja, Tournoi Inter-Quartier : le sport comme langage commun du quartier.",
    imageUrl: IMG.sport,
    metric: "Liga del Pueblo · Padel · Foot en salle",
    paragraphs: [
      "Le sport rassemble tout le monde. BZ Family organise des événements qui font bouger le quartier : la Liga del Pueblo, tournoi de street football, Bendo 2 Bandeja, tournoi de padel, et le Tournoi Inter-Quartier de foot en salle.",
      "Ces rendez-vous créent des souvenirs communs, valorisent les talents du quartier et rapprochent les générations.",
      "Derrière chaque tournoi, il y a des bénévoles, des partenaires et des jeunes qui s'impliquent dans l'organisation.",
    ],
  },
];

export const fallbackEvents: EventItem[] = [
  {
    id: "static-tournoi-inter-quartier-2026",
    slug: "tournoi-inter-quartier-2026",
    title: "Tournoi Inter-Quartier 2026",
    description:
      "Foot en salle : 16 équipes de 16 à 18 ans venues de plusieurs quartiers s'affrontent au Gymnase André Erbland.",
    date: "2026-12-31",
    time: "Horaires communiqués aux équipes",
    location: "Gymnase André Erbland, Mulhouse",
    capacity: 16,
    registeredCount: 0,
    imageUrl: IMG.sport,
    tag: "Sport · 16-18 ans",
    free: true,
    details: [
      "16 équipes, joueurs de 16 à 18 ans.",
      "Inscriptions par les capitaines d'équipe uniquement.",
      "En partenariat avec la Ville de Mulhouse, l'État et des associations partenaires.",
    ],
    registration: {
      type: "link",
      url: "https://www.instagram.com/bzfamily68/",
      label: "Capitaines : demander le lien d'inscription",
    },
  },
  {
    id: "static-soiree-nouvel-an-2026",
    slug: "soiree-nouvel-an-2026",
    title: "Soirée du Nouvel An en famille",
    description:
      "Une soirée gratuite et ouverte à tous pour fêter la nouvelle année ensemble : repas, animations pour les enfants et musique.",
    date: "2026-12-31",
    time: "Dès 19h",
    location: "Salle de la Doller, Mulhouse",
    capacity: null,
    registeredCount: 0,
    imageUrl: IMG.fete,
    tag: "Famille · Gratuit",
    free: true,
    details: [
      "Repas partagé, animations enfants, musique.",
      "Gratuit et ouvert à tous.",
      "Avec la Ville de Mulhouse, l'État et le CSC Pax.",
    ],
    registration: { type: "info", label: "Entrée libre, venez en famille" },
  },
];

export const fallbackArticles: ArticleItem[] = [
  {
    id: "static-article-tournoi",
    slug: "tournoi-inter-quartier-16-equipes",
    title: "Tournoi Inter-Quartier : 16 équipes le 31 décembre",
    excerpt:
      "Le foot en salle clôture l'année : 16 équipes de 16-18 ans au Gymnase André Erbland. Les capitaines inscrivent leur équipe.",
    category: "Sport",
    imageUrl: IMG.sport,
    publishedAt: "2026-12-07",
    content: [
      "BZ Family organise le Tournoi Inter-Quartier 2026, un tournoi de foot en salle réservé aux 16-18 ans, le jeudi 31 décembre 2026 au Gymnase André Erbland à Mulhouse.",
      "Seize équipes venues de plusieurs quartiers vont s'affronter dans un esprit de respect et de fair-play. Les inscriptions se font par les capitaines d'équipe.",
      "Le tournoi est soutenu par la Ville de Mulhouse, l'État et des associations partenaires. Pour inscrire votre équipe, contactez-nous sur Instagram.",
    ].join("\n\n"),
  },
  {
    id: "static-article-nouvel-an",
    slug: "soiree-nouvel-an-salle-de-la-doller",
    title: "On fête le Nouvel An ensemble à la Salle de la Doller",
    excerpt:
      "Repas, animations pour les enfants et musique : une soirée gratuite, ouverte à toutes les familles, dès 19h.",
    category: "Événement",
    imageUrl: IMG.fete,
    publishedAt: "2026-12-05",
    content: [
      "Le 31 décembre 2026, BZ Family vous invite à fêter la nouvelle année en famille à la Salle de la Doller, à Mulhouse, à partir de 19h.",
      "Au programme : un repas, des animations pour les enfants et de la musique. La soirée est gratuite et ouverte à tous.",
      "Elle est organisée avec le soutien de la Ville de Mulhouse, de l'État et du CSC Pax, centre socio-culturel de Bourtzwiller.",
    ].join("\n\n"),
  },
  {
    id: "static-article-liga",
    slug: "liga-del-pueblo-deuxieme-edition",
    title: "Liga del Pueblo : retour sur la deuxième édition",
    excerpt:
      "Le tournoi de street football de BZ Family a remis le quartier en mouvement pour sa deuxième édition.",
    category: "Sport",
    imageUrl: IMG.jeunes,
    publishedAt: "2026-09-15",
    content: [
      "La Liga del Pueblo, le tournoi de street football porté par BZ Family, a vécu sa deuxième édition en 2026.",
      "Joueurs, bénévoles, familles et partenaires se sont retrouvés autour d'un même terrain. Une preuve de plus que le sport est un langage commun dans le quartier.",
      "Rendez-vous pour la prochaine édition : suivez-nous sur Instagram pour ne rien manquer.",
    ].join("\n\n"),
  },
];

export const fallbackPartners: PartnerItem[] = [
  {
    id: "static-ville-mulhouse",
    name: "Ville de Mulhouse",
    type: "INSTITUTIONAL",
    description: "Soutient les événements de quartier portés par l'association.",
    websiteUrl: "https://www.mulhouse.fr",
  },
  {
    id: "static-etat",
    name: "État",
    type: "INSTITUTIONAL",
    description: "Partenaire du Tournoi Inter-Quartier et de la Soirée du Nouvel An.",
  },
  {
    id: "static-csc-pax",
    name: "CSC Pax",
    type: "COMMUNITY",
    description: "Centre socio-culturel de Bourtzwiller, partenaire de proximité.",
  },
];

export const fallbackGallery: GalleryItem[] = [
  { id: "g11", title: "Liga del Pueblo, les tribunes", category: "Sport", src: "/images/gallery/11.jpg" },
  { id: "g9", title: "L'équipe BZ Family", category: "Bénévoles", src: "/images/gallery/9.jpg" },
  { id: "g7", title: "Sortie au lac", category: "Quartier", src: "/images/gallery/7.jpg" },
  { id: "g8", title: "Canoë avec les jeunes", category: "Sport", src: "/images/gallery/8.jpg" },
  { id: "g2", title: "Tresses et maquillage", category: "Actions", src: "/images/gallery/2.jpg" },
  { id: "g6", title: "Soirée BZ Family", category: "Événements", src: "/images/gallery/6.jpg" },
  { id: "g15", title: "Le goûter du quartier", category: "Événements", src: "/images/gallery/15.jpg" },
  { id: "g12", title: "Sur le terrain", category: "Sport", src: "/images/gallery/12.jpg" },
  { id: "g16", title: "Match sous les fumigènes", category: "Sport", src: "/images/gallery/16.jpg" },
  { id: "g1", title: "Repas entre copains", category: "Événements", src: "/images/gallery/1.jpg" },
  { id: "g14", title: "La fête des enfants", category: "Événements", src: "/images/gallery/14.jpg" },
  { id: "g4", title: "Initiation à la boxe", category: "Sport", src: "/images/gallery/4.jpg" },
  { id: "g3", title: "Le local jeunes", category: "Quartier", src: "/images/gallery/3.jpg" },
  { id: "g13", title: "Tournoi de padel", category: "Sport", src: "/images/gallery/13.jpg" },
  { id: "g10", title: "Pédalo entre jeunes", category: "Quartier", src: "/images/gallery/10.jpg" },
  { id: "g5", title: "Atelier coiffure", category: "Actions", src: "/images/gallery/5.jpg" },
];

export const aboutTimeline = [
  {
    year: "Le début",
    title: "Des habitants qui s'organisent",
    text: "BZ Family naît à Bourtzwiller, portée par des habitants qui veulent agir concrètement pour leur quartier.",
  },
  {
    year: "Au quotidien",
    title: "Des actions à l'année",
    text: "Aide aux devoirs, accompagnement des jeunes, ateliers de français pour les mamans, colis alimentaires.",
  },
  {
    year: "2026",
    title: "Liga del Pueblo, édition 2",
    text: "Le tournoi de street football revient pour une deuxième édition, aux côtés de Bendo 2 Bandeja, le tournoi de padel.",
  },
  {
    year: "31.12.2026",
    title: "Tournoi Inter-Quartier & Nouvel An",
    text: "16 équipes au Gymnase André Erbland l'après-midi, puis une soirée familiale gratuite à la Salle de la Doller.",
  },
];

export const aboutValues = [
  { title: "Proximité", text: "On agit là où on vit. Les besoins du quartier, on les connaît parce qu'on les partage." },
  { title: "Dignité", text: "Aider sans juger. Chacun est accueilli tel qu'il est, avec respect." },
  { title: "Transmission", text: "Les grands accompagnent les petits. Ce qu'on reçoit, on le redonne." },
  { title: "Transparence", text: "On explique ce qu'on fait, avec qui, et comment chaque euro est utilisé." },
];
