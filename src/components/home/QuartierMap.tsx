"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { LineReveal } from "@/components/motion/LineReveal";
import { mapPins } from "@/lib/content/impact";
import { cn } from "@/lib/utils";

/* Rues schématiques générées une fois (déterministes) */
const STREETS = [
  "M-20 120 C 200 90, 420 160, 620 120 S 900 60, 1020 110",
  "M-20 300 C 180 280, 380 340, 560 300 S 860 250, 1020 290",
  "M-20 520 C 220 480, 400 560, 640 520 S 880 470, 1020 520",
  "M140 -20 C 160 200, 110 420, 170 720",
  "M380 -20 C 360 220, 420 460, 390 720",
  "M640 -20 C 660 180, 600 420, 650 720",
  "M860 -20 C 840 240, 900 460, 870 720",
  "M-20 640 L 1020 40",
];
const CANAL = "M-40 430 C 150 380, 260 470, 430 440 S 720 360, 1040 420";

export function QuartierMap() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setActive(Math.min(mapPins.length - 1, Math.max(0, Math.floor(p * mapPins.length))));
  });

  const pin = mapPins[active];
  const zoom = reduced ? 1 : 1.45;
  const tx = reduced ? 0 : (50 - pin.x) * zoom;
  const ty = reduced ? 0 : (50 - pin.y) * zoom;

  return (
    <section
      ref={ref}
      className={cn("relative bg-papier-deep", !reduced && "lg:h-[var(--map-h)]")}
      style={{ "--map-h": `${mapPins.length * 75 + 25}vh` } as React.CSSProperties}
    >
      <div className={cn("flex flex-col overflow-hidden", !reduced && "lg:sticky lg:top-0 lg:h-[100svh]")}>
        <div className="container-bz grid flex-1 items-center gap-8 py-20 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-4">
            <p className="kicker">Sur le terrain</p>
            <LineReveal
              className="display mt-6 text-[clamp(2.8rem,5.5vw,5.5rem)]"
              lines={["Là où", <span key="q" className="serif-accent text-signal-deep">ça se passe.</span>]}
            />
            <div className="mt-8 min-h-[13rem]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={pin.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.35 }}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-signal-deep">{pin.kind}</p>
                  <p className="display mt-2 text-4xl">{pin.label}</p>
                  <p className="mt-3 text-encre/65">{pin.text}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {pin.facts.map((f) => (
                      <li key={f} className="rounded-full border border-encre/15 px-3 py-1.5 text-sm">
                        {f}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-6 flex gap-2">
              {mapPins.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={p.label}
                  onClick={() => setActive(i)}
                  className={cn("h-2 rounded-full transition-all", i === active ? "w-10 bg-encre" : "w-2 bg-encre/25")}
                />
              ))}
            </div>
          </div>

          <div className="relative aspect-[10/7] w-full overflow-hidden rounded-[28px] bg-encre lg:col-span-8">
            <motion.div
              className="absolute inset-0"
              animate={{ scale: zoom, x: `${tx}%`, y: `${ty}%` }}
              transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1] }}
            >
              <svg viewBox="0 0 1000 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
                <rect width="1000" height="700" fill="#0d0c0a" />
                {Array.from({ length: 22 }).map((_, i) => (
                  <rect
                    key={i}
                    x={((i * 137) % 900) + 20}
                    y={((i * 211) % 600) + 30}
                    width={40 + ((i * 53) % 70)}
                    height={30 + ((i * 29) % 50)}
                    rx="6"
                    fill="#1a1916"
                  />
                ))}
                {STREETS.map((d) => (
                  <path key={d} d={d} fill="none" stroke="#2c2a26" strokeWidth="10" strokeLinecap="round" />
                ))}
                <path d={CANAL} fill="none" stroke="#2b35d6" strokeOpacity="0.55" strokeWidth="18" strokeLinecap="round" />
              </svg>

              {mapPins.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActive(i)}
                  className="group absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  aria-label={`${p.label} — ${p.kind}`}
                >
                  <span
                    className={cn(
                      "relative flex h-4 w-4 items-center justify-center rounded-full transition-all",
                      i === active ? "bg-signal" : "bg-papier/70"
                    )}
                  >
                    {i === active && <span className="absolute inset-0 animate-ping rounded-full bg-signal" />}
                  </span>
                  <span
                    className={cn(
                      "absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold transition-all",
                      i === active ? "bg-papier text-encre" : "bg-encre/60 text-papier/70"
                    )}
                  >
                    {p.label}
                  </span>
                </button>
              ))}
            </motion.div>
            <span className="absolute bottom-4 left-4 rounded-full bg-encre/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-papier/60 backdrop-blur">
              Plan schématique · non à l&apos;échelle
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
