/**
 * Couche d'accès aux contenus publics.
 * Chaque fonction lit la base (back-office) et retombe sur les contenus
 * de secours si la base n'est pas configurée, injoignable ou vide :
 * le site public ne plante jamais à cause de la base de données.
 */
import prisma from "@/lib/prisma";
import {
  fallbackActions,
  fallbackArticles,
  fallbackEvents,
  fallbackGallery,
  fallbackPartners,
  IMG,
} from "./fallback";
import type {
  ActionItem,
  ArticleItem,
  EventItem,
  GalleryItem,
  PartnerItem,
} from "./types";

const hasDatabase = Boolean(process.env.DATABASE_URL?.trim());

async function safe<T>(label: string, query: () => Promise<T>): Promise<T | null> {
  if (!hasDatabase) return null;
  try {
    return await Promise.race([
      query(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("timeout")), 4000)
      ),
    ]);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[content] ${label} : base indisponible, secours utilisé — ${message}`);
    return null;
  }
}

const toISO = (d: Date | string) => (typeof d === "string" ? d : d.toISOString());

/* ─── Actions ───────────────────────────────────────────────── */
export async function getActions(): Promise<ActionItem[]> {
  const rows = await safe("actions", () =>
    prisma.action.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } })
  );
  if (!rows?.length) return fallbackActions;
  return rows.map((a) => {
    const fb = fallbackActions.find((f) => f.slug === a.slug);
    return {
      slug: a.slug,
      title: a.title,
      label: a.category,
      summary: a.summary,
      paragraphs: a.content.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
      imageUrl: a.imageUrl || fb?.imageUrl || IMG.equipe,
      metric: fb?.metric,
      schedule: fb?.schedule,
    };
  });
}

export async function getAction(slug: string): Promise<ActionItem | null> {
  const all = await getActions();
  return (
    all.find((a) => a.slug === slug) ??
    fallbackActions.find((a) => a.slug === slug) ??
    null
  );
}

/* ─── Événements ────────────────────────────────────────────── */
export async function getEvents(): Promise<EventItem[]> {
  const rows = await safe("événements", () =>
    prisma.event.findMany({ orderBy: { date: "asc" } })
  );
  if (!rows?.length) return fallbackEvents;
  return rows.map((e) => ({
    id: e.id,
    slug: e.slug,
    title: e.title,
    description: e.description,
    date: toISO(e.date),
    time: e.time,
    location: e.location,
    capacity: e.capacity,
    registeredCount: e.registeredCount,
    imageUrl: e.imageUrl || IMG.fete,
    registration: { type: "form" as const },
  }));
}

export async function getEvent(slug: string): Promise<EventItem | null> {
  const all = await getEvents();
  return all.find((e) => e.slug === slug) ?? fallbackEvents.find((e) => e.slug === slug) ?? null;
}

function dayStart(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function splitEvents(events: EventItem[]) {
  const today = dayStart();
  const sorted = [...events].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  return {
    upcoming: sorted.filter((e) => dayStart(new Date(e.date)) >= today),
    past: sorted.filter((e) => dayStart(new Date(e.date)) < today).reverse(),
  };
}

/* ─── Actualités ────────────────────────────────────────────── */
export async function getArticles(): Promise<ArticleItem[]> {
  const rows = await safe("actualités", () =>
    prisma.article.findMany({
      where: { publishedAt: { not: null, lte: new Date() } },
      orderBy: { publishedAt: "desc" },
    })
  );
  if (!rows?.length) return fallbackArticles;
  return rows.map((a) => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    content: a.content,
    category: a.category,
    imageUrl: a.imageUrl || IMG.fete,
    publishedAt: toISO(a.publishedAt ?? a.createdAt),
  }));
}

export async function getArticle(slug: string): Promise<ArticleItem | null> {
  const all = await getArticles();
  return all.find((a) => a.slug === slug) ?? fallbackArticles.find((a) => a.slug === slug) ?? null;
}

/* ─── Partenaires ───────────────────────────────────────────── */
export async function getPartners(): Promise<PartnerItem[]> {
  const rows = await safe("partenaires", () =>
    prisma.partner.findMany({ orderBy: { createdAt: "asc" } })
  );
  if (!rows?.length) return fallbackPartners;
  return rows.map((p) => ({
    id: p.id,
    name: p.name,
    type: p.type,
    description: p.description,
    websiteUrl: p.websiteUrl,
    logoUrl: p.logoUrl,
  }));
}

/* ─── Galerie ───────────────────────────────────────────────── */
export async function getGallery(): Promise<GalleryItem[]> {
  const rows = await safe("galerie", () =>
    prisma.galleryMedia.findMany({ where: { type: "IMAGE" }, orderBy: { createdAt: "desc" } })
  );
  if (!rows?.length) return fallbackGallery;
  return rows.map((m) => ({
    id: m.id,
    title: m.albumTitle,
    category: m.category,
    src: m.mediaUrl,
  }));
}

export const isDatabaseConfigured = hasDatabase;
