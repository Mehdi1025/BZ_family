# BZ Family — site de l'association

> Ensemble, faisons grandir notre quartier. Bourtzwiller · Mulhouse.

**Stack** : Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · Lenis · Prisma + PostgreSQL · Auth.js · HelloAsso · Resend.

## Démarrage

```bash
npm install
cp .env.example .env      # remplir les variables
npm run db:push           # applique le schéma (nouveaux champs de dons inclus)
ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run db:seed
npm run dev
```

Le site public fonctionne **même sans base de données** : chaque page retombe sur des contenus de secours (`src/lib/content/fallback.ts`).

## À compléter avant la mise en ligne

| Fichier | Quoi |
|---|---|
| `src/lib/site.ts` | E-mail, adresse exacte, n° RNA, directeur·rice de publication, `taxReceipts` (reçus fiscaux) |
| `src/lib/content/impact.ts` | **Chiffres d'exemple** : équivalences de dons, répartition des fonds, micro-projets, paliers mécénat. Passer `IMPACT_IS_PLACEHOLDER` à `false` une fois les vrais chiffres saisis (la mention « Données d'exemple » disparaît). |
| `public/images/…` | Photos provisoires (banque d'images) à remplacer par de vraies photos de l'asso, mêmes noms de fichiers |
| `src/lib/content/impact.ts` → `beforeAfter` | Une vraie paire de photos avant / après |
| `src/lib/content/fallback.ts` | Lien Tally d'inscription des capitaines (Tournoi Inter-Quartier) |

## Fonctionnalités clés

- Dons via **widget HelloAsso** (iframe formulaire) sur `/faire-un-don` — boutons « Donner » mènent au formulaire ; mode API redirection optionnel (`NEXT_PUBLIC_HELLOASSO_DON_MODE=checkout`)
- Grand Livre Vivant : constellation canvas (1 point = 5 personnes touchées, 1 point orange = 1 vrai don payé) + vue Audit filtrable
- Certificat d'impact numéroté (PNG) sur la page de remerciement
- Compteur d'impact piloté au scroll, simulateur avec réduction d'impôt, Sankey de répartition des fonds
- Générateur de dossier mécénat (aperçu + PDF), mur des soutiens
- Mode Éditorial / Synthèse, curseur contextuel, boutons magnétiques, respect de `prefers-reduced-motion`

## Admin

`/admin/login` — le compte est créé par `npm run db:seed` à partir de `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
`/api/health` donne l'état de la configuration (sans jamais exposer d'identifiants).

## Paiement des dons (HelloAsso)

Renseigner `HELLOASSO_CLIENT_ID`, `HELLOASSO_CLIENT_SECRET`, `HELLOASSO_ORGANIZATION_SLUG`. Dans HelloAsso → *Intégrations et API*, déclarer l’URL de notification :

`https://www.bzfamily.fr/api/helloasso/webhook`

Tester d’abord avec `HELLOASSO_SANDBOX=true` (compte helloasso-sandbox.com).

Après changement de schéma dons : `npx prisma migrate deploy` (prod) ou `npm run db:push` (dev).