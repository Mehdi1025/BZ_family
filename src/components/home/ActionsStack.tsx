"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { LineReveal } from "@/components/motion/LineReveal";
import { Magnetic } from "@/components/motion/Magnetic";
import type { ActionItem } from "@/lib/content/types";

const TONES = ["bg-papier-deep", "bg-encre text-papier", "bg-signal", "bg-card", "bg-jaune"] as const;

function StackCard({
  a,
  i,
  n,
  progress,
}: {
  a: ActionItem;
  i: number;
  n: number;
  progress: MotionValue<number>;
}) {
  const reduced = useReducedMotion();
  const target = 1 - (n - i - 1) * 0.045;
  const start = i / n;
  const scale = useTransform(progress, [start, 1], [1, target]);
  const rotateX = useTransform(progress, [start, start + 1 / n, 1], [0, 0, (n - i - 1) * 2.2]);
  const brightness = useTransform(progress, [start, 1], [1, 1 - (n - i - 1) * 0.06]);
  const filter = useTransform(brightness, (b) => `brightness(${b})`);
  const tone = TONES[i % TONES.length];
  const dark = tone.includes("encre");

  return (
    <li className="sticky mb-6 [perspective:1600px] lg:mb-10" style={{ top: `calc(5.5rem + ${i * 1.25}rem)` }}>
      <motion.article
        style={reduced ? undefined : { scale, rotateX, filter, transformOrigin: "50% 0%" }}
        className={`group grid min-h-[70svh] overflow-hidden rounded-[28px] border border-encre/10 shadow-card will-change-transform lg:min-h-[76svh] lg:grid-cols-12 ${tone}`}
      >
        <div className="flex flex-col justify-between gap-10 p-7 sm:p-10 lg:col-span-6 lg:p-14">
          <div className="flex items-center justify-between text-sm font-semibold uppercase tracking-[0.2em]">
            <span>{a.label}</span>
            <span className="tabular-nums opacity-60">
              {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
          </div>
          <div>
            <h3 className="display text-[clamp(2.6rem,5.4vw,5.6rem)] [overflow-wrap:anywhere]">
              <Link href={`/nos-actions/${a.slug}`} className="after:absolute after:inset-0 lg:after:hidden">
                {a.title}
              </Link>
            </h3>
            <p className={`mt-6 max-w-lg text-lg leading-relaxed ${dark ? "text-papier/70" : "text-encre/70"}`}>{a.summary}</p>
            {a.metric && <p className="mt-4 text-sm font-semibold">{a.metric}</p>}
          </div>
          <div className="relative z-10 flex flex-wrap items-center gap-3">
            <Magnetic strength={0.2}>
              <DonateButton
                cursorLabel="Financer"
                className={`inline-flex h-12 items-center rounded-full px-6 text-sm font-bold transition-colors ${dark ? "bg-signal text-white hover:bg-papier hover:text-encre" : "bg-encre text-papier hover:bg-papier hover:text-encre"}`}
              >
                Financer cette action
              </DonateButton>
            </Magnetic>
            <Link
              href={`/nos-actions/${a.slug}`}
              className={`inline-flex h-12 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors ${dark ? "border-papier/25 hover:bg-papier hover:text-encre" : "border-encre/20 hover:bg-encre hover:text-papier"}`}
            >
              Découvrir <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <Link href={`/nos-actions/${a.slug}`} className="relative min-h-[240px] overflow-hidden lg:col-span-6" tabIndex={-1} aria-hidden>
          <Image src={a.imageUrl} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="photo object-cover group-hover:scale-105" />
        </Link>
      </motion.article>
    </li>
  );
}

/** Pile de cartes en perspective, feuilletée au scroll comme un dossier de presse. */
export function ActionsStack({ actions }: { actions: ActionItem[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section className="section-padding">
      <div className="container-bz">
        <div className="mb-14 flex flex-col gap-8 lg:mb-20 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="kicker">Nos actions</p>
            <LineReveal
              className="display mt-6 text-display-md"
              lines={[`${actions.length} actions.`, <span key="a" className="serif-accent text-signal-deep">Toute l&apos;année.</span>]}
            />
          </div>
          <Link href="/nos-actions" className="link-underline inline-flex items-center gap-2 text-base font-semibold">
            Toutes nos actions <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <ol ref={ref} className="relative">
          {actions.map((a, i) => (
            <StackCard key={a.slug} a={a} i={i} n={actions.length} progress={scrollYProgress} />
          ))}
        </ol>
      </div>
    </section>
  );
}
