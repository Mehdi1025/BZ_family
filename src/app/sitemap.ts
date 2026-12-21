import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { getActions, getArticles, getEvents } from "@/lib/content/queries";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url;
  const now = new Date();
  const pages = [
    "",
    "/app",
    "/app/evenements",
    "/app/actualites",
    "/app/don",
    "/app/benevole",
    "/a-propos",
    "/nos-actions",
    "/evenements",
    "/actualites",
    "/galerie",
    "/devenir-benevole",
    "/faire-un-don",
    "/partenaires",
    "/contact",
    "/mentions-legales",
    "/politique-confidentialite",
  ];
  const [actions, events, articles] = await Promise.all([getActions(), getEvents(), getArticles()]);
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, lastModified: now, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...actions.map((a) => ({ url: `${base}/nos-actions/${a.slug}`, lastModified: now, priority: 0.6 })),
    ...events.map((e) => ({ url: `${base}/evenements/${e.slug}`, lastModified: now, priority: 0.6 })),
    ...articles.map((a) => ({ url: `${base}/actualites/${a.slug}`, lastModified: new Date(a.publishedAt), priority: 0.5 })),
  ];
}
