import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { CtaBand } from "@/components/shared/CtaBand";
import { Reveal } from "@/components/motion/Reveal";
import { MicroProjects } from "@/components/home/MicroProjects";
import { getActions } from "@/lib/content/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Nos actions",
  description:
    "Aide aux devoirs, accompagnement des jeunes, ateliers de français, colis alimentaires, sport : les actions de BZ Family à Bourtzwiller.",
  alternates: { canonical: "/nos-actions" },
};

export default async function ActionsPage() {
  const actions = await getActions();
  return (
    <>
      <PageHero
        kicker="Nos actions"
        title="Agir toute"
        accent="l'année."
        intro="Des actions du quotidien qui changent des vies, et des événements qui rassemblent tout le quartier."
      />
      <section className="container-bz pb-20">
        <ul className="border-t border-encre/15">
          {actions.map((a, i) => (
            <Reveal as="li" key={a.slug} className="border-b border-encre/15">
              <Link href={`/nos-actions/${a.slug}`} className="group grid items-center gap-6 py-8 lg:grid-cols-12 lg:py-10">
                <span className="display text-2xl text-encre/35 lg:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                <div className="lg:col-span-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-signal-deep">{a.label}</p>
                  <h2 className="display mt-2 text-[clamp(2.4rem,5vw,4.8rem)] transition-transform duration-500 group-hover:translate-x-2">
                    {a.title}
                  </h2>
                  <p className="mt-3 max-w-xl text-encre/65">{a.summary}</p>
                </div>
                <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] lg:col-span-4">
                  <Image src={a.imageUrl} alt={a.title} fill sizes="(max-width:1024px) 100vw, 33vw" className="photo object-cover group-hover:scale-105" />
                </div>
                <ArrowUpRight className="hidden h-10 w-10 justify-self-end transition-transform duration-500 group-hover:rotate-45 lg:col-span-1 lg:block" strokeWidth={1.3} />
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>
      <MicroProjects />
      <CtaBand />
    </>
  );
}
