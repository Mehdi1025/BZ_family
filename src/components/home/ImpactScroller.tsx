"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { Magnetic } from "@/components/motion/Magnetic";
import { PlaceholderNote } from "@/components/shared/PlaceholderNote";
import { impactTiers } from "@/lib/content/impact";
import { formatEuros } from "@/lib/utils";

/**
 * Compteur d'impact « vivant » : le scroll fait monter le montant
 * et révèle, palier par palier, ce que ce montant finance concrètement.
 */
export function ImpactScroller() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const n = impactTiers.length;
  const [amount, setAmount] = useState(impactTiers[0].amount);
  const [index, setIndex] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    // Chaque palier dispose d'une portion de scroll égale ; on interpole entre paliers.
    const pos = Math.min(n - 1, Math.max(0, p * (n - 1) * 1.08));
    const i = Math.floor(pos);
    const t = pos - i;
    const from = impactTiers[i].amount;
    const to = impactTiers[Math.min(n - 1, i + 1)].amount;
    const raw = from + (to - from) * t;
    const unit = raw < 100 ? 5 : raw < 500 ? 10 : 50;
    setAmount(Math.max(impactTiers[0].amount, Math.round(raw / unit) * unit));
    setIndex(t > 0.92 ? Math.min(n - 1, i + 1) : i);
  });

  const rail = useTransform(scrollYProgress, [0, 0.93], ["0%", "100%"]);
  const tier = impactTiers[index];

  if (reduced) {
    return (
      <section className="bg-encre py-24 text-papier">
        <div className="container-bz">
          <p className="kicker text-papier/70">Ton don, en vrai</p>
          <ul className="mt-10 divide-y divide-papier/10">
            {impactTiers.map((t) => (
              <li key={t.amount} className="flex flex-wrap items-baseline justify-between gap-4 py-6">
                <span className="display text-5xl">{formatEuros(t.amount)}</span>
                <span className="text-lg">
                  {t.title} <span className="text-papier/60">{t.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative bg-encre text-papier" style={{ height: `${n * 70 + 60}vh` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div className="container-bz flex flex-1 flex-col justify-center gap-10 py-24">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="kicker text-papier/70">Ton don, en vrai</p>
            <PlaceholderNote dark />
          </div>

          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p
                className="display tabular-nums text-[clamp(5.5rem,20vw,19rem)] leading-[0.8] text-papier"
                aria-live="polite"
              >
                {formatEuros(amount)}
              </p>
            </div>
            <div className="min-h-[9rem] lg:col-span-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tier.amount}
                  initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="text-sm uppercase tracking-[0.2em] text-signal">= {formatEuros(tier.amount)}</p>
                  <p className="display mt-3 text-[clamp(2.4rem,4.5vw,4.5rem)]">{tier.title}</p>
                  <p className="mt-2 text-lg text-papier/65">{tier.detail}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Rail des paliers */}
          <div className="relative mt-4">
            <div className="h-px w-full bg-papier/15" />
            <motion.div className="absolute left-0 top-0 h-px bg-signal" style={{ width: rail }} />
            <div className="mt-4 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
              {impactTiers.map((t, i) => (
                <span
                  key={t.amount}
                  className={`text-xs tabular-nums transition-colors sm:text-sm ${i <= index ? "text-papier" : "text-papier/35"}`}
                >
                  {formatEuros(t.amount)}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Magnetic>
              <DonateButton
                amount={amount}
                className="inline-flex h-14 items-center rounded-full bg-signal px-7 text-base font-bold text-white transition-colors hover:bg-papier hover:text-encre"
              >
                Donner {formatEuros(amount)}
              </DonateButton>
            </Magnetic>
            <span className="text-sm text-papier/50">Continue de défiler pour voir plus loin →</span>
          </div>
        </div>
      </div>
    </section>
  );
}
