"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, Mail } from "lucide-react";
import { LineReveal } from "@/components/motion/LineReveal";
import { PlaceholderNote } from "@/components/shared/PlaceholderNote";
import { fundsBreakdown } from "@/lib/content/impact";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const W = 1000;
const H = 460;
const NODE = 14;
const GAP = 26;
const X = [0, 470, W - NODE];

function band(x0: number, y0: number, x1: number, y1: number, h: number) {
  const c = (x0 + x1) / 2;
  return `M${x0},${y0} C${c},${y0} ${c},${y1} ${x1},${y1} L${x1},${y1 + h} C${c},${y1 + h} ${c},${y0 + h} ${x0},${y0 + h} Z`;
}

function computeLayout() {
  const total = fundsBreakdown.reduce((s, b) => s + b.share, 0);
  const subCount = fundsBreakdown.reduce((s, b) => s + b.items.length, 0);
  const k = (H - GAP * (subCount - 1)) / total; // px par %
  const leftTop = (H - total * k) / 2;
  let ly = leftTop;
  let my = (H - (total * k + GAP * (fundsBreakdown.length - 1))) / 2;
  let ry = 0;
  const layout = fundsBreakdown.map((b) => {
    const h = b.share * k;
    const subs: { label: string; h: number; my: number; ry: number }[] = [];
    let sub = my;
    for (const it of b.items) {
      const sh = it.share * k;
      subs.push({ label: it.label, h: sh, my: sub, ry });
      sub += sh;
      ry += sh + GAP;
    }
    const node = { b, h, ly, my, subs };
    ly += h;
    my += h + GAP;
    return node;
  });
  return { total, k, leftTop, layout };
}

const LAYOUT = computeLayout();

/** Sankey interactif : où vont 100 € donnés. Survol ou clic pour le détail. */
export function FundsFlow({ id }: { id?: string }) {
  const [active, setActive] = useState(fundsBreakdown[0].id);
  const { total, k, leftTop, layout } = LAYOUT;

  const current = fundsBreakdown.find((b) => b.id === active) ?? fundsBreakdown[0];

  return (
    <section id={id} className="section-padding bg-encre text-papier">
      <div className="container-bz">
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="kicker text-papier/70">Transparence</p>
              <PlaceholderNote dark />
            </div>
            <LineReveal
              className="display mt-6 text-display-md"
              lines={["Où vont", <span key="e" className="serif-accent text-signal">vos 100 €.</span>]}
            />
          </div>
          <p className="max-w-md text-lg leading-relaxed text-papier/65">
            Survolez ou touchez un flux pour voir le détail et les justificatifs disponibles.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <svg viewBox={`-190 -10 ${W + 470} ${H + 20}`} className="h-auto w-full" role="img" aria-label="Répartition des dons">
              <text x={-12} y={leftTop + (total * k) / 2} textAnchor="end" dominantBaseline="middle" className="fill-papier font-display text-[64px] font-extrabold">
                100 €
              </text>
              <rect x={X[0]} y={leftTop} width={NODE} height={total * k} rx={3} className="fill-papier" />

              {layout.map(({ b, h, ly: y0, my: y1, subs }) => {
                const on = b.id === active;
                return (
                  <g
                    key={b.id}
                    className="cursor-pointer"
                    onMouseEnter={() => setActive(b.id)}
                    onClick={() => setActive(b.id)}
                    onFocus={() => setActive(b.id)}
                    tabIndex={0}
                    role="button"
                    aria-label={`${b.label} : ${b.share} %`}
                    aria-pressed={on}
                  >
                    <path
                      d={band(X[0] + NODE, y0, X[1], y1, h)}
                      fill={b.color}
                      style={{ opacity: on ? 0.9 : 0.22, transition: "opacity .5s" }}
                    />
                    <rect x={X[1]} y={y1} width={NODE} height={h} rx={3} fill={b.color} />
                    <text x={X[1] + NODE + 14} y={y1 + 24} className="fill-papier text-[26px] font-semibold">
                      {b.label}
                    </text>
                    <text x={X[1] + NODE + 14} y={y1 + 56} className="fill-papier text-[24px]" style={{ fillOpacity: 0.6 }}>
                      {b.share} %
                    </text>
                    {subs.map((s) => (
                      <g key={s.label}>
                        <path
                          d={band(X[1] + NODE, s.my, X[2], s.ry, s.h)}
                          fill={b.color}
                          style={{ opacity: on ? 0.55 : 0.12, transition: "opacity .5s" }}
                        />
                        <rect x={X[2]} y={s.ry} width={NODE} height={s.h} rx={3} fill={b.color} />
                        <text x={X[2] + NODE + 12} y={s.ry + s.h / 2} dominantBaseline="middle" className="fill-papier text-[24px]" style={{ fillOpacity: on ? 1 : 0.45 }}>
                          {s.label}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-4">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Postes de dépense">
              {fundsBreakdown.map((b) => (
                <button
                  key={b.id}
                  role="tab"
                  aria-selected={b.id === active}
                  onClick={() => setActive(b.id)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                    b.id === active ? "border-papier bg-papier text-encre" : "border-papier/20 text-papier/70 hover:border-papier/60"
                  )}
                >
                  {b.label}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="mt-8 rounded-3xl border border-papier/10 bg-ink-2 p-7"
              >
                <p className="display text-7xl" style={{ color: current.color }}>
                  {current.share}&nbsp;%
                </p>
                <p className="mt-2 text-xl font-semibold">{current.label}</p>
                <p className="mt-3 text-papier/65">{current.description}</p>
                <ul className="mt-6 space-y-3 border-t border-papier/10 pt-5 text-sm">
                  {current.items.map((it) => (
                    <li key={it.label} className="flex justify-between gap-4">
                      <span className="text-papier/75">{it.label}</span>
                      <span className="tabular-nums">{it.share} %</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  {current.proofUrl ? (
                    <a
                      href={current.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-papier px-5 py-3 text-sm font-semibold text-encre"
                    >
                      <FileText className="h-4 w-4" /> {current.proofLabel ?? "Voir le justificatif"}
                    </a>
                  ) : (
                    <a
                      href={`mailto:${siteConfig.email}?subject=${encodeURIComponent(`Justificatifs — ${current.label}`)}`}
                      className="inline-flex items-center gap-2 rounded-full border border-papier/25 px-5 py-3 text-sm font-semibold transition-colors hover:bg-papier hover:text-encre"
                    >
                      <Mail className="h-4 w-4" /> Justificatifs sur demande
                    </a>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
