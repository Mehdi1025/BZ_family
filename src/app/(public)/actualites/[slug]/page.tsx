import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LineReveal } from "@/components/motion/LineReveal";
import { CtaBand } from "@/components/shared/CtaBand";
import { getArticle, getArticles } from "@/lib/content/queries";
import { siteConfig } from "@/lib/site";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: "Article introuvable" };
  return {
    title: a.title,
    description: a.excerpt,
    alternates: { canonical: `/actualites/${slug}` },
    openGraph: { type: "article", publishedTime: a.publishedAt, images: [a.imageUrl] },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const [article, all] = await Promise.all([getArticle(slug), getArticles()]);
  if (!article) notFound();
  const paragraphs = article.content.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const [lead, ...rest] = paragraphs;
  const related = all.filter((a) => a.slug !== slug).slice(0, 2);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    datePublished: article.publishedAt,
    image: [`${siteConfig.url}${article.imageUrl}`],
    publisher: { "@type": "Organization", name: "BZ Family" },
  };

  return (
    <article>
      <header className="container-bz pb-12 pt-32 lg:pt-40">
        <Link href="/actualites" className="inline-flex items-center gap-2 text-sm font-semibold text-encre/60 hover:text-encre">
          <ArrowLeft className="h-4 w-4" /> Toutes les actus
        </Link>
        <p className="kicker mt-10">
          {article.category} · {formatDate(article.publishedAt)}
        </p>
        <LineReveal as="h1" immediate className="display mt-6 max-w-6xl text-[clamp(3rem,8vw,8rem)]" lines={[article.title]} />
      </header>
      <div className="container-bz">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[28px] lg:aspect-[21/9]">
          <Image src={article.imageUrl} alt={article.title} fill preload sizes="100vw" className="object-cover" />
        </div>
      </div>
      <div className="container-bz section-padding">
        <div className="prose-bz mx-auto max-w-3xl">
          {lead && <p className="lead">{lead}</p>}
          {rest.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
      {related.length > 0 && (
        <section className="container-bz border-t border-encre/10 pt-14">
          <p className="kicker">À lire aussi</p>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            {related.map((r) => (
              <Link key={r.id} href={`/actualites/${r.slug}`} className="group grid grid-cols-[8rem_1fr] items-center gap-5">
                <div className="relative aspect-square overflow-hidden rounded-2xl">
                  <Image src={r.imageUrl} alt="" fill sizes="128px" className="photo object-cover" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-encre/50">{formatDate(r.publishedAt)}</p>
                  <p className="display mt-1 text-2xl group-hover:text-signal-deep">{r.title}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      <CtaBand />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
