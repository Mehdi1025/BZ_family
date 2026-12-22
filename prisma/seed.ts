import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  fallbackActions,
  fallbackArticles,
  fallbackEvents,
  fallbackGallery,
  fallbackPartners,
} from "../src/lib/content/fallback";

const prisma = new PrismaClient();

function parseDay(dateStr: string): Date {
  return new Date(`${dateStr}T12:00:00.000Z`);
}

function eventDescription(ev: (typeof fallbackEvents)[number]): string {
  const base = ev.description.trim();
  const details = ev.details?.filter(Boolean) ?? [];
  if (!details.length) return base;
  return `${base}\n\n${details.map((d) => `• ${d}`).join("\n")}`;
}

function eventCapacity(ev: (typeof fallbackEvents)[number]): number {
  if (ev.capacity !== null && ev.capacity > 0) return ev.capacity;
  return 500;
}

/**
 * Seed : compte admin + contenus démo (mêmes textes que le site / fallback).
 * Ré-exécutable : upsert par slug / URL sans supprimer ce que tu as ajouté à la main.
 *
 *   ADMIN_EMAIL=...  ADMIN_PASSWORD=...  npm run db:seed
 */
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (email && password) {
    if (password.length < 8) throw new Error("ADMIN_PASSWORD doit faire au moins 8 caractères.");
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.upsert({
      where: { email },
      update: { passwordHash, role: "ADMIN" },
      create: { email, name: "Administrateur BZ Family", role: "ADMIN", passwordHash },
    });
    console.log(`Compte admin prêt : ${email}`);
  } else {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD absents : compte admin inchangé.");
  }

  for (const a of fallbackActions) {
    await prisma.action.upsert({
      where: { slug: a.slug },
      update: {
        title: a.title,
        category: a.label,
        summary: a.summary,
        content: a.paragraphs.join("\n\n"),
        imageUrl: a.imageUrl,
        isActive: true,
      },
      create: {
        title: a.title,
        slug: a.slug,
        category: a.label,
        summary: a.summary,
        content: a.paragraphs.join("\n\n"),
        imageUrl: a.imageUrl,
        isActive: true,
      },
    });
  }
  console.log(`Actions démo : ${fallbackActions.length} (upsert)`);

  for (const p of fallbackPartners) {
    const existing = await prisma.partner.findFirst({ where: { name: p.name } });
    const data = {
      name: p.name,
      type: p.type,
      description: p.description ?? null,
      websiteUrl: p.websiteUrl ?? null,
      logoUrl: p.logoUrl ?? null,
    };
    if (existing) {
      await prisma.partner.update({ where: { id: existing.id }, data });
    } else {
      await prisma.partner.create({ data });
    }
  }
  console.log(`Partenaires démo : ${fallbackPartners.length}`);

  for (const ev of fallbackEvents) {
    await prisma.event.upsert({
      where: { slug: ev.slug },
      update: {
        title: ev.title,
        description: eventDescription(ev),
        date: parseDay(ev.date),
        time: ev.time,
        location: ev.location,
        capacity: eventCapacity(ev),
        imageUrl: ev.imageUrl,
      },
      create: {
        title: ev.title,
        slug: ev.slug,
        description: eventDescription(ev),
        date: parseDay(ev.date),
        time: ev.time,
        location: ev.location,
        capacity: eventCapacity(ev),
        registeredCount: ev.registeredCount ?? 0,
        imageUrl: ev.imageUrl,
      },
    });
  }
  console.log(`Événements démo : ${fallbackEvents.length} (upsert)`);

  for (const art of fallbackArticles) {
    const publishedAt = parseDay(art.publishedAt);
    await prisma.article.upsert({
      where: { slug: art.slug },
      update: {
        title: art.title,
        excerpt: art.excerpt,
        content: art.content,
        category: art.category,
        imageUrl: art.imageUrl,
        publishedAt,
      },
      create: {
        title: art.title,
        slug: art.slug,
        excerpt: art.excerpt,
        content: art.content,
        category: art.category,
        imageUrl: art.imageUrl,
        publishedAt,
      },
    });
  }
  console.log(`Actualités démo : ${fallbackArticles.length} (publiées, upsert)`);

  for (const item of fallbackGallery) {
    const existing = await prisma.galleryMedia.findFirst({
      where: { mediaUrl: item.src },
    });
    const data = {
      albumTitle: item.title,
      mediaUrl: item.src,
      category: item.category,
      type: "IMAGE" as const,
    };
    if (existing) {
      await prisma.galleryMedia.update({ where: { id: existing.id }, data });
    } else {
      await prisma.galleryMedia.create({ data });
    }
  }
  console.log(`Galerie démo : ${fallbackGallery.length} médias`);

  console.log(
    "Seed terminé — le back-office et le site utilisent la même base (tu peux supprimer ou éditer depuis l’admin).",
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());