/**
 * Aligne la table GalleryMedia sur les titres/catégories de fallbackGallery
 * (photos /images/gallery/1.jpg … 16.jpg).
 *
 * Usage (lecture seule, défaut) :
 *   node scripts/sync-gallery-from-fallback.mjs
 *
 * Application en base :
 *   node scripts/sync-gallery-from-fallback.mjs --apply
 *
 * N’altère que GalleryMedia (update par mediaUrl, create si 10–16 manquants).
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const apply = process.argv.includes("--apply");
const prisma = new PrismaClient();

/** Miroir de `fallbackGallery` dans src/lib/content/fallback.ts (gallery/1…16). */
const GALLERY_META = [
  { mediaUrl: "/images/gallery/1.jpg", albumTitle: "Repas entre copains", category: "Événements" },
  { mediaUrl: "/images/gallery/2.jpg", albumTitle: "Tresses et maquillage", category: "Actions" },
  { mediaUrl: "/images/gallery/3.jpg", albumTitle: "Le local jeunes", category: "Quartier" },
  { mediaUrl: "/images/gallery/4.jpg", albumTitle: "Initiation à la boxe", category: "Sport" },
  { mediaUrl: "/images/gallery/5.jpg", albumTitle: "Atelier coiffure", category: "Actions" },
  { mediaUrl: "/images/gallery/6.jpg", albumTitle: "Soirée BZ Family", category: "Événements" },
  { mediaUrl: "/images/gallery/7.jpg", albumTitle: "Sortie au lac", category: "Quartier" },
  { mediaUrl: "/images/gallery/8.jpg", albumTitle: "Canoë avec les jeunes", category: "Sport" },
  { mediaUrl: "/images/gallery/9.jpg", albumTitle: "L'équipe BZ Family", category: "Bénévoles" },
  { mediaUrl: "/images/gallery/10.jpg", albumTitle: "Pédalo entre jeunes", category: "Quartier" },
  { mediaUrl: "/images/gallery/11.jpg", albumTitle: "Liga del Pueblo, les tribunes", category: "Sport" },
  { mediaUrl: "/images/gallery/12.jpg", albumTitle: "Sur le terrain", category: "Sport" },
  { mediaUrl: "/images/gallery/13.jpg", albumTitle: "Tournoi de padel", category: "Sport" },
  { mediaUrl: "/images/gallery/14.jpg", albumTitle: "La fête des enfants", category: "Événements" },
  { mediaUrl: "/images/gallery/15.jpg", albumTitle: "Le goûter du quartier", category: "Événements" },
  { mediaUrl: "/images/gallery/16.jpg", albumTitle: "Match sous les fumigènes", category: "Sport" },
];

const byPath = new Map(GALLERY_META.map((m) => [m.mediaUrl, m]));

async function main() {
  if (!process.env.DATABASE_URL?.trim()) {
    console.error("DATABASE_URL manquant — configure .env puis relance.");
    process.exit(1);
  }

  const planned = { updates: [], creates: [], skipped: [] };

  for (let n = 1; n <= 16; n++) {
    const mediaUrl = `/images/gallery/${n}.jpg`;
    const meta = byPath.get(mediaUrl);
    if (!meta) {
      planned.skipped.push({ mediaUrl, reason: "pas dans fallbackGallery" });
      continue;
    }

    const rows = await prisma.galleryMedia.findMany({
      where: { mediaUrl, type: "IMAGE" },
    });

    if (rows.length === 0) {
      if (n >= 10 && n <= 16) {
        planned.creates.push(meta);
      } else {
        planned.skipped.push({
          mediaUrl,
          reason: "absent en base — pas de création auto pour 1–9",
        });
      }
      continue;
    }

    for (const row of rows) {
      const needsTitle = row.albumTitle !== meta.albumTitle;
      const needsCat = row.category !== meta.category;
      if (needsTitle || needsCat) {
        planned.updates.push({
          id: row.id,
          mediaUrl,
          from: { albumTitle: row.albumTitle, category: row.category },
          to: { albumTitle: meta.albumTitle, category: meta.category },
        });
      }
    }
  }

  console.log(JSON.stringify(planned, null, 2));
  console.log(
    `\nRésumé : ${planned.updates.length} mise(s) à jour, ${planned.creates.length} création(s), ${planned.skipped.length} ignoré(s).`,
  );

  if (!apply) {
    console.log("\nMode dry-run. Pour écrire en base : node scripts/sync-gallery-from-fallback.mjs --apply");
    return;
  }

  for (const u of planned.updates) {
    await prisma.galleryMedia.update({
      where: { id: u.id },
      data: { albumTitle: u.to.albumTitle, category: u.to.category },
    });
  }
  for (const c of planned.creates) {
    await prisma.galleryMedia.create({
      data: {
        albumTitle: c.albumTitle,
        mediaUrl: c.mediaUrl,
        category: c.category,
        type: "IMAGE",
      },
    });
  }
  console.log("Base mise à jour.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());