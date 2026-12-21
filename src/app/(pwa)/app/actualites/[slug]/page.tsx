import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, getArticles } from "@/lib/content/queries";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: "Article" };
  return { title: a.title };
}

export default async function PwaArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const paragraphs = article.content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="space-y-6 pb-4">
      <Link href="/app/actualites" className="text-sm font-semibold text-encre/60">
        ← Actualités
      </Link>

      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">
          {article.category} · {formatDate(article.publishedAt)}
        </p>
        <h1 className="display mt-3 text-4xl leading-tight">{article.title}</h1>
      </header>

      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
        <Image src={article.imageUrl} alt="" fill sizes="100vw" className="object-cover" priority />
      </div>

      <div className="space-y-4 text-base leading-relaxed text-encre/80">
        {paragraphs.map((p) => (
          <p key={p.slice(0, 40)}>{p}</p>
        ))}
      </div>

      <Link
        href="/app/don"
        className="flex h-12 items-center justify-center rounded-full bg-signal text-sm font-bold text-white"
      >
        Soutenir BZ Family
      </Link>
    </article>
  );
}