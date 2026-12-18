"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { LineReveal } from "@/components/motion/LineReveal";
import type { EventItem } from "@/lib/content/types";

const day = (d: string) => new Intl.DateTimeFormat("fr-FR", { day: "2-digit", timeZone: "Europe/Paris" }).format(new Date(d));
const month = (d: string) =>
  new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "Europe/Paris" }).format(new Date(d)).replace(".", "");
const weekday = (d: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", timeZone: "Europe/Paris" }).format(new Date(d));

/** Agenda en grandes lignes, avec image qui suit le pointeur (desktop). */
export function Agenda({ events }: { events: EventItem[] }) {
  const [hover, setHover] = useState<string | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 30 });
  const sy = useSpring(y, { stiffness: 260, damping: 30 });
  const current = events.find((e) => e.id === hover);

  return (
    <section className="section-padding">
      <div className="container-bz">
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="kicker">Agenda</p>
            <LineReveal
              className="display mt-6 text-display-md"
              lines={["Les prochains", <span key="r" className="serif-accent text-signal-deep">rendez-vous.</span>]}
            />
          </div>
          <Link href="/evenements" className="link-underline inline-flex items-center gap-2 text-base font-semibold">
            Tout l&apos;agenda <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {events.length === 0 ? (
          <p className="border-t border-encre/10 py-10 text-lg text-encre/60">
            Pas de rendez-vous annoncé pour l&apos;instant. Suis-nous sur Instagram pour être prévenu en premier.
          </p>
        ) : (
          <ul
            className="relative border-t border-encre/15"
            onPointerMove={(e) => {
              x.set(e.clientX);
              y.set(e.clientY);
            }}
            onPointerLeave={() => setHover(null)}
          >
            {events.map((ev) => (
              <li key={ev.id} className="border-b border-encre/15">
                <Link
                  href={`/evenements/${ev.slug}`}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover(ev.id)}
                  className="group grid grid-cols-[auto_1fr_auto] items-center gap-5 py-7 sm:gap-10 sm:py-10"
                >
                  <span className="flex w-20 flex-col items-center rounded-2xl bg-encre py-3 text-papier transition-colors group-hover:bg-signal group-hover:text-encre sm:w-28 sm:py-4">
                    <span className="display text-4xl leading-none sm:text-6xl">{day(ev.date)}</span>
                    <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em]">{month(ev.date)}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-encre/50">
                      {weekday(ev.date)} · {ev.time}
                      {ev.tag ? ` · ${ev.tag}` : ""}
                    </span>
                    <span className="display mt-2 block text-[clamp(1.9rem,4.4vw,4.2rem)] transition-transform duration-500 group-hover:translate-x-2">
                      {ev.title}
                    </span>
                    <span className="mt-1 block text-encre/60">{ev.location}</span>
                  </span>
                  <ArrowUpRight className="h-8 w-8 shrink-0 transition-transform duration-500 group-hover:rotate-45 sm:h-10 sm:w-10" strokeWidth={1.4} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <AnimatePresence>
        {current && (
          <motion.div
            aria-hidden
            className="pointer-events-none fixed left-0 top-0 z-30 hidden lg:block"
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative -ml-40 -mt-56 h-56 w-80 overflow-hidden rounded-2xl shadow-lift">
              <Image src={current.imageUrl} alt="" fill sizes="320px" className="object-cover" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
