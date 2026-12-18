"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { LineReveal } from "@/components/motion/LineReveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { PlaceholderNote } from "@/components/shared/PlaceholderNote";
import { microProjects } from "@/lib/content/impact";
import { formatEuros } from "@/lib/utils";

/** Dons fléchés par micro-projet, avec barre de progression. */
export function MicroProjects({ compact = false }: { compact?: boolean }) {
  const reduced = useReducedMotion();
  return (
    <section className={compact ? "py-16" : "section-padding"} id="projets">
      <div className="container-bz">
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="kicker">Dons fléchés</p>
              <PlaceholderNote />
            </div>
            <LineReveal
              className="display mt-6 text-display-md"
              lines={["Choisis ce que", <span key="m" className="serif-accent text-signal-deep">tu finances.</span>]}
            />
          </div>
          <p className="max-w-md text-lg leading-relaxed text-encre/65">
            Chaque projet a un objectif précis. 100 % de ton don fléché va au projet choisi.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {microProjects.map((p) => {
            const pct = Math.min(100, Math.round((p.raised / p.goal) * 100));
            const left = Math.max(0, p.goal - p.raised);
            return (
              <article
                key={p.id}
                data-cursor="Financer"
                className="group flex flex-col overflow-hidden rounded-[24px] border border-encre/10 bg-card transition-shadow duration-500 hover:shadow-lift"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image src={p.imageUrl} alt={p.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="photo object-cover group-hover:scale-105" />
                  <span className="absolute left-4 top-4 rounded-full bg-papier px-3 py-1.5 text-xs font-bold uppercase tracking-[0.15em]">
                    {p.tag}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="display text-[2.1rem]">{p.title}</h3>
                  <p className="mt-2 text-encre/65">{p.description}</p>

                  <div className="mt-auto pt-8">
                    <div className="flex items-baseline justify-between">
                      <span className="display text-5xl">{pct}&nbsp;%</span>
                      <span className="text-sm text-encre/60">
                        reste <strong className="text-encre">{formatEuros(left)}</strong>
                      </span>
                    </div>
                    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-encre/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${p.title} : ${pct} % financé`}>
                      <motion.div
                        className="h-full origin-left rounded-full bg-signal"
                        style={{ width: `${pct}%` }}
                        initial={reduced ? false : { scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-encre/50">
                      {formatEuros(p.raised)} collectés sur {formatEuros(p.goal)}
                    </p>
                    <Magnetic strength={0.2} className="mt-6">
                      <DonateButton
                        projectId={p.id}
                        cursorLabel="Financer"
                        className="inline-flex h-12 items-center gap-2 rounded-full bg-encre px-6 text-sm font-bold text-papier transition-colors hover:bg-signal hover:text-white"
                      >
                        Financer ce projet <ArrowUpRight className="h-4 w-4" />
                      </DonateButton>
                    </Magnetic>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
