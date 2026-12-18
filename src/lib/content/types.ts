export type Registration =
  | { type: "form" }
  | { type: "link"; url: string; label: string }
  | { type: "info"; label: string };

export interface ActionItem {
  slug: string;
  title: string;
  label: string;
  summary: string;
  paragraphs: string[];
  imageUrl: string;
  metric?: string;
  schedule?: string;
}

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  /** Date ISO (YYYY-MM-DD ou date complète) */
  date: string;
  time: string;
  location: string;
  capacity: number | null;
  registeredCount: number;
  imageUrl: string;
  tag?: string;
  free?: boolean;
  details?: string[];
  registration: Registration;
}

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  imageUrl: string;
  publishedAt: string;
}

export type PartnerKind = "INSTITUTIONAL" | "CORPORATE" | "COMMUNITY" | "MEDIA";

export interface PartnerItem {
  id: string;
  name: string;
  type: PartnerKind;
  description?: string | null;
  websiteUrl?: string | null;
  logoUrl?: string | null;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  src: string;
}
