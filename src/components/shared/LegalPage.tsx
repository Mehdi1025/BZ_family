import type { ReactNode } from "react";
import { PageHero } from "@/components/shared/PageHero";

export interface LegalSection {
  title: string;
  body: ReactNode;
}

export function LegalPage({ kicker, title, intro, sections }: { kicker: string; title: string; intro: string; sections: LegalSection[] }) {
  return (
    <>
      <PageHero kicker={kicker} title={title} intro={intro} />
      <section className="container-bz pb-28">
        <div className="grid gap-12 lg:grid-cols-12">
          <nav aria-label="Sommaire" className="hidden lg:col-span-3 lg:block">
            <ol className="sticky top-28 space-y-2 text-sm">
              {sections.map((s, i) => (
                <li key={s.title}>
                  <a href={`#s${i}`} className="text-encre/55 transition-colors hover:text-encre">
                    {String(i + 1).padStart(2, "0")} — {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="divide-y divide-encre/10 border-y border-encre/10 lg:col-span-8 lg:col-start-5">
            {sections.map((s, i) => (
              <article key={s.title} id={`s${i}`} className="grid gap-4 py-10 sm:grid-cols-[4rem_1fr]">
                <span className="display text-3xl text-encre/30">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h2 className="display text-4xl">{s.title}</h2>
                  <div className="mt-4 space-y-3 text-[17px] leading-relaxed text-encre/70">{s.body}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
