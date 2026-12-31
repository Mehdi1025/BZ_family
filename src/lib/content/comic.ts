/**
 * BD au scroll « Le quartier, en trois cases » — contenu et calage.
 *
 * Images définitives attendues dans /public/images/bd/ (voir README_BD dans
 * PROMPTS_CURSOR.md). Tant que COMIC_ASSETS_READY vaut false, le composant
 * utilise les photos existantes avec un traitement « encre » en CSS.
 */
export const COMIC_ASSETS_READY = false;

export interface ComicImage {
  src: string;
  /** Dimensions réelles du fichier (px) */
  w: number;
  h: number;
  /** Point focal (fractions de l'image) */
  fx: number;
  fy: number;
}

const FINAL = {
  terrain: { src: "/images/bd/case-terrain.webp", w: 1536, h: 1024, fx: 0.52, fy: 0.72 },
  declic: { src: "/images/bd/case-declic.webp", w: 1024, h: 1536, fx: 0.6, fy: 0.34 },
  rdv: { src: "/images/bd/case-rendez-vous.webp", w: 1536, h: 1024, fx: 0.5, fy: 0.62 },
  soleil: "/images/bd/soleil.webp",
  colis: "/images/bd/medaillon-colis.webp",
  ballon: "/images/bd/medaillon-ballon.webp",
};

const FALLBACK = {
  terrain: { src: "/images/hero.jpg", w: 1600, h: 901, fx: 0.5, fy: 0.55 },
  declic: { src: "/images/gallery/12.jpg", w: 1066, h: 1600, fx: 0.48, fy: 0.42 },
  rdv: { src: "/images/events/marche.jpg", w: 1066, h: 711, fx: 0.55, fy: 0.6 },
  soleil: null as string | null,
  colis: "/images/events/cuisine.jpg",
  ballon: "/images/gallery/4.jpg",
};

export const comicAssets = COMIC_ASSETS_READY ? FINAL : FALLBACK;

/** Calque soleil dans la case III (fractions de la largeur/hauteur de l'image) */
export const SUN = COMIC_ASSETS_READY ? { x: 0.39, y: 0.02, s: 0.22 } : { x: 0.06, y: 0.04, s: 0.13 };
/** Disque orange dans la case III : centre (x, y) et rayon r (fractions de la largeur). Caler avec /?calage */
export const DISC = COMIC_ASSETS_READY ? { x: 0.498, y: 0.43, r: 0.036 } : { x: 0.8, y: 0.26, r: 0.045 };

export const comicTitle = "Bourtzwiller";

export const comicCaptions = [
  "Chapitre I. Bourtzwiller, un soir d'hiver. Les besoins sont là, tout le monde les voit.",
  "Alors des habitants ont décidé de ne plus attendre.",
  "Ça commence toujours petit : un cahier ouvert, un colis préparé, une phrase apprise.",
  "Aujourd'hui, BZ Family, c'est plus de 5 000 personnes touchées.",
  "Pas à pas : aide aux devoirs, colis, ateliers de français… et le sport pour rassembler tout le monde.",
  "Le 31 décembre, 16 équipes au Gymnase André Erbland. Le ballon est lancé.",
];

export const comicOutro = {
  title: "La suite, on l'écrit avec toi.",
  sub: "BZ Family · Bourtzwiller, Mulhouse",
};

export const comicLabels = {
  a: "Case une : une rue de Bourtzwiller au crépuscule, une silhouette chargée d'un sac",
  b: "Case deux : un adolescent lève les yeux",
  c: "Case trois : des marches mènent à un gymnase, un grand cercle orange sur sa façade, un soleil se lève derrière",
};
