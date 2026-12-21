import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getArticles } from "@/lib/content/queries";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Actualités",
};

export default async function PwaNewsPage() {
  const articles = await getArticles();

  return (
    <div className="space-y-8 pb-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">Actus</p>
        <h2 className="display mt-2 text-4xl">Le quartier en mouvement</h2>
      </div>

      <ul className="space-y-4">
        {articles.length === 0 ? (
          <li className="rounded-2xl border border-dashed border-encre/20 p-6 text-sm text-encre/60">
            Aucune actualité publiée pour le moment.
          </li>
        ) : (
          articles.map((a) => (
            <li key={a.id}>
              <Link
                href={`/app/actualites/${a.slug}`}
                className="block overflow-hidden rounded-2xl border border-encre/10"
              >
                <div className="relative aspect-[16/10] w-full">
                  <Image src={a.imageUrl} alt="" fill sizes="100vw" className="object-cover" />
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold text-encre/50">
                    {a.category} · {formatDate(a.publishedAt)}
                  </p>
                  <h3 className="mt-1 text-xl font-bold leading-snug">{a.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-encre/65">{a.excerpt}</p>
                </div>
              </Link>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}