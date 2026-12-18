import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { getArticles } from "@/lib/content/queries";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Actualités",
  description: "Les nouvelles de BZ Family et du quartier de Bourtzwiller.",
  alternates: { canonical: "/actualites" },
};

export default async function NewsPage() {
  const [first, ...rest] = await getArticles();
  return (
    <>
      <PageHero kicker="Actualités" title="Les nouvelles" accent="du quartier." />
      <section className="container-bz pb-28">
        {first && (
          <Link href={`/actualites/${first.slug}`} className="group grid gap-8 border-t border-encre/15 pt-10 lg:grid-cols-12">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[24px] lg:col-span-7">
              <Image src={first.imageUrl} alt={first.title} fill preload sizes="(max-width:1024px) 100vw, 58vw" className="photo object-cover group-hover:scale-105" />
            </div>
            <div className="flex flex-col justify-end lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-encre/50">
                {first.category} · {formatDate(first.publishedAt)}
              </p>
              <h2 className="display mt-3 text-[clamp(2.6rem,4.8vw,4.8rem)] transition-colors group-hover:text-signal-deep">{first.title}</h2>
              <p className="mt-4 text-lg text-encre/65">{first.excerpt}</p>
              <span className="mt-6 inline-flex items-center gap-2 font-semibold">
                Lire <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
              </span>
            </div>
          </Link>
        )}
        <div className="mt-20 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((a, i) => (
            <Reveal key={a.id} delay={(i % 3) * 0.06}>
              <Link href={`/actualites/${a.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[20px]">
                  <Image src={a.imageUrl} alt={a.title} fill sizes="(max-width:768px) 100vw, 33vw" className="photo object-cover group-hover:scale-105" />
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-encre/50">
                  {a.category} · {formatDate(a.publishedAt)}
                </p>
                <h3 className="display mt-2 text-3xl transition-colors group-hover:text-signal-deep">{a.title}</h3>
                <p className="mt-2 line-clamp-2 text-encre/65">{a.excerpt}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
