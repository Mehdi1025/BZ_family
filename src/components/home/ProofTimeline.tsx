"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { FileDown, MapPin } from "lucide-react";
import { LineReveal } from "@/components/motion/LineReveal";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { proofTimeline } from "@/lib/content/impact";

function Card({ item, index }: { item: (typeof proofTimeline)[number]; index: number }) {
  return (
    <article className="group flex w-[82vw] shrink-0 snap-start flex-col overflow-hidden rounded-[24px] border border-encre/10 bg-card sm:w-[440px]">
      <div className="relative aspect-[4/3] overflow-hidden lg:aspect-[16/10]">
        <Image src={item.imageUrl} alt={item.title} fill sizes="440px" className="photo object-cover group-hover:scale-105" />
        <span className="absolute left-4 top-4 rounded-full bg-papier px-3 py-1.5 text-xs font-bold uppercase tracking-[0.15em]">
          {item.date}
        </span>
        <span className="display absolute bottom-3 right-4 text-6xl text-papier/90">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-encre/50">
          <MapPin className="h-3.5 w-3.5" /> {item.place}
        </p>
        <h3 className="display mt-3 text-4xl">{item.title}</h3>
        {item.metric && <p className="mt-2 font-semibold text-signal-deep">{item.metric}</p>}
        <p className="mt-3 text-encre/65">{item.text}</p>
        {item.reportUrl && (
          <a
            href={item.reportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold"
          >
            <FileDown className="h-4 w-4" /> Mini-rapport (PDF)
          </a>
        )}
      </div>
    </article>
  );
}

/** Frise horizontale « Preuves sur le terrain », pilotée par le scroll vertical (desktop). */
export function ProofTimeline() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [distance, setDistance] = useState(0);
  const desktop = useMediaQuery("(min-width: 1024px)");

  const pinned = desktop && !reduced;

  useEffect(() => {
    if (!pinned) return;
    const measure = () => {
      if (track.current) setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned]);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  const header = (
    <div className="container-bz mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="kicker">Preuves sur le terrain</p>
        <LineReveal
          className="display mt-6 text-display-md"
          lines={["Ce qu'on a fait,", <span key="p" className="serif-accent text-signal-deep">pas ce qu&apos;on promet.</span>]}
        />
      </div>
      <p className="max-w-md text-lg leading-relaxed text-encre/65">
        Dates, lieux, résultats. Les mini-rapports s&apos;ajoutent au fil des actions.
      </p>
    </div>
  );

  if (!pinned) {
    return (
      <section className="section-padding">
        {header}
        <div className="hide-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(1.25rem,4vw,3.5rem)] pb-4" data-lenis-prevent>
          {proofTimeline.map((item, i) => (
            <Card key={item.title} item={item} index={i} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={section} className="relative" style={{ height: `calc(100vh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16">
        {header}
        <motion.div ref={track} style={{ x }} className="flex w-max gap-6 px-[clamp(1.25rem,4vw,3.5rem)]">
          {proofTimeline.map((item, i) => (
            <Card key={item.title} item={item} index={i} />
          ))}
          <div className="flex w-[380px] shrink-0 flex-col justify-end rounded-[24px] bg-signal p-8">
            <p className="display text-6xl">Et la suite,</p>
            <p className="serif-accent text-5xl">on l&apos;écrit avec vous.</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
