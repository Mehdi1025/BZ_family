import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LineReveal } from "@/components/motion/LineReveal";
import type { ArticleItem } from "@/lib/content/types";
import { formatDate } from "@/lib/utils";

export function NewsList({ articles }: { articles: ArticleItem[] }) {
  return (
    <section className="section-padding">
      <div className="container-bz">
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="kicker">Actualités</p>
            <LineReveal
              className="display mt-6 text-display-md"
              lines={["Des nouvelles", <span key="n" className="serif-accent text-signal-deep">du quartier.</span>]}
            />
          </div>
          <Link href="/actualites" className="link-underline inline-flex items-center gap-2 font-semibold">
            Toutes les actus <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {articles.slice(0, 3).map((a, i) => (
            <Link key={a.id} href={`/actualites/${a.slug}`} className={`group block ${i === 1 ? "md:mt-20" : ""} ${i === 2 ? "md:mt-10" : ""}`}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[22px]">
                <Image src={a.imageUrl} alt={a.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="photo object-cover group-hover:scale-105" />
                <span className="absolute left-4 top-4 rounded-full bg-papier px-3 py-1.5 text-xs font-bold uppercase tracking-[0.15em]">
                  {a.category}
                </span>
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-encre/50">{formatDate(a.publishedAt)}</p>
              <h3 className="display mt-2 text-[2.2rem] transition-colors group-hover:text-signal-deep">{a.title}</h3>
              <p className="mt-2 line-clamp-2 text-encre/65">{a.excerpt}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
