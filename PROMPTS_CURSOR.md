# Prompts Cursor — BZ Family

Tout est **déjà codé et intégré** dans ce zip. Palette du site : **bleu du site d'origine en couleur principale** (`#2563EB`, échelle `primary-50 → 900` reprise de l'ancien site), avec les couleurs d'avant en secondaires : orange « braise » `#FF4F1A`, jaune `#FFC23D`, encre `#0D0C0A`, papier `#F2EDE3`.

**Exception : la BD au scroll reste en noir + orange** (encre, papier, une seule couleur d'accent orange `#FF4F1A`). Ne pas y mettre de bleu.

| Fichier | Rôle |
|---|---|
| `src/app/globals.css` | Tokens : `signal` = bleu (couleur d'action), `signal-light` pour le bleu sur fond sombre, `braise` = orange, `jaune`, `bleu-nuit`, `bleu-ciel` |
| `src/components/ui/orbit-hero.tsx` + `.module.css` | Hero : anneau 3D de panneaux autour de la main BZ, titre, CTA don/mécénat, cartes 31.12, badge rotatif |
| `src/components/home/HeroReveal.tsx` | 2e temps du hero : photo virée en duotone bleu qui s'ouvre au scroll, « avec » souligné en orange, tampon rotatif |
| `src/components/ui/bz-scroll-comic.tsx` + `.module.css` | BD au scroll en 3 cases, encre noire + orange (remplace « Du terrain brut à l'impact réel ») |
| `src/lib/content/comic.ts` | Textes, images et calage de la BD |

---

## Prompt 1 : à coller dans Cursor après avoir ouvert le projet

```
Contexte : projet Next.js 16 (App Router, React 19), TypeScript strict, Tailwind v4 (tokens dans src/app/globals.css via @theme, pas de tailwind.config), Prisma, HelloAsso, Resend. Lis README.md et PROMPTS_CURSOR.md avant toute modification.

Charte couleurs à respecter :
- Couleur principale = bleu #2563EB (token `signal` / `primary`). Boutons d'action : `bg-signal text-white`. Texte bleu sur fond sombre : `text-signal-light` (#60A5FA).
- Couleurs secondaires : orange `braise` #FF4F1A (accents ponctuels : tampons, soulignés), `jaune` #FFC23D, `encre` #0D0C0A, `papier` #F2EDE3.
- La BD au scroll (bz-scroll-comic) reste en noir + orange : n'y ajoute pas de bleu.
- Ne jamais mettre de texte `text-encre` sur un fond `bg-signal` (contraste insuffisant).

Tâches :
1. Installe les dépendances : `npm install`. Si `prisma generate` échoue, relance `npx prisma generate`.
2. Applique le schéma Prisma (champs Donation : projectId, recurring, isPublic, publicName) : `npm run db:push`.
3. Lance `npx tsc --noEmit`, `npx eslint src` et `npm run build`. Corrige toute erreur SANS changer le design ni les textes.
4. Lance `npm run dev` et vérifie la page d'accueil à 390, 768, 1024, 1440 et 1920 px de large :
   - Aucun débordement horizontal (document.documentElement.scrollWidth === largeur de la fenêtre).
   - OrbitHero : titre jamais sous le Header, l'anneau tourne (figé avec prefers-reduced-motion), « Faire un don » ouvre le tiroir de don.
   - HeroReveal : la photo s'ouvre en duotone bleu, le mot « avec » se souligne en orange, l'étiquette « Notre manière de faire » reste lisible.
   - BzScrollComic : les 3 cases s'enchaînent au scroll, les légendes se tapent, le disque orange inonde les 4 coins, l'écran final orange affiche « Faire un don » et « Devenir bénévole », puis le scroll reprend normalement.
   - Hors BD, cherche les éléments restés en orange qui devraient être bleus (boutons, liens, puces) et passe-les sur le token `signal`, sans toucher aux accents orange voulus.
5. Ne réintroduis AUCUNE ressource externe (Google Fonts, CDN d'images) et aucun faux témoignage ni avatar.
```

---

## Prompt 2 : quand les vraies cases de BD sont prêtes

```
Les cases dessinées de la BD sont dans public/images/bd/ :
case-terrain.webp (1536×1024), case-declic.webp (1024×1536), case-rendez-vous.webp (1536×1024, avec un rond plein orange sur la façade, le ciel en transparence), soleil.webp (512×512, fond transparent), medaillon-colis.webp, medaillon-ballon.webp.

1. Dans src/lib/content/comic.ts, passe COMIC_ASSETS_READY à true et ajuste dans FINAL les tailles réelles (w, h) et les points focaux (fx, fy) de chaque image.
2. Ouvre http://localhost:3000/?calage : un cercle en pointillés montre la position de DISC sur la case III et un curseur en bas fige la progression. Ajuste DISC { x, y, r } (fractions de la largeur de l'image) jusqu'à ce que le cercle recouvre exactement le rond dessiné. Ajuste SUN { x, y, s } pour que le soleil se lève derrière le toit.
3. Vérifie que le traitement « encre » CSS (classe .ink + trame .halftone) ne s'applique plus quand COMIC_ASSETS_READY vaut true.
4. Relance tsc, eslint et build.
```

---

## Prompts de génération des 6 images de la BD

À utiliser dans Higgsfield, Midjourney ou Firefly. Garder le même début pour la cohérence :

```
Style commun : hand-inked comic panel, black ink with crosshatching, visible paper grain, off-white paper #f2ede3, ONE spot colour only: orange #FF4F1A, no text, no logos, no real people, cinematic framing.

1. case-terrain (3:2) : dusk street in a French housing estate, tall apartment blocks, a lone silhouette walking with a heavy bag, empty sky taking the top third.
2. case-declic (2:3) : close-up portrait of a teenager looking up, hopeful, hoodie, soft light from above.
3. case-rendez-vous (3:2) : wide stone steps leading up to a gymnasium facade, a large solid orange circle painted at the centre of the wall, empty winter sky above the roof (transparent sky if possible).
4. soleil (1:1, transparent background) : inked winter sun, single circle with hatching.
5. medaillon-colis (1:1) : close-up of a hand placing a tin can into a cardboard food parcel.
6. medaillon-ballon (1:1) : close-up of a football under a sneaker on a gym floor.
```

---

## Modifier les textes

- **Hero** : constantes `TITLE_1`, `TITLE_2`, `SUBTITLE`, `EVENT_L`, `EVENT_R` et le tableau `PANELS` en haut de `src/components/ui/orbit-hero.tsx`. Garder des textes courts dans les panneaux : ils sont étroits.
- **2e section (HeroReveal)** : phrase et tampon dans `src/components/home/HeroReveal.tsx`.
- **BD** : `comicTitle`, `comicCaptions` (6 légendes, dans l'ordre), `comicOutro` et `comicLabels` dans `src/lib/content/comic.ts`.
- **Couleurs** : tout se règle dans le bloc `@theme` de `src/app/globals.css`.
- **Mode capture** : ajouter `?still` à l'URL fige l'anneau du hero (utile pour les captures d'écran).
