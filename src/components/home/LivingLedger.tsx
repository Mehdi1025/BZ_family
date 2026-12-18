"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll } from "framer-motion";
import { Sparkles, Table2, X } from "lucide-react";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { MARK_D, MARK_VB } from "@/components/shared/Brand";
import { Magnetic } from "@/components/motion/Magnetic";
import type { LedgerEntry } from "@/app/api/ledger/route";
import { cn, formatDate, formatEuros } from "@/lib/utils";

/** 1 point de la constellation = 5 personnes touchées (5 000+ → 1 000 points). */
const PEOPLE = 5000;
const PER_POINT = 5;
const BASE = PEOPLE / PER_POINT;

interface Pt {
  cx: number; cy: number; // nuage
  tx: number; ty: number; // forme (la main BZ)
  ph: number; sp: number; r: number;
  entry?: LedgerEntry;
}

function sampleMark(count: number): [number, number][] {
  const [, , w, h] = MARK_VB.split(" ").map(Number);
  const S = 220;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = Math.round((S * h) / w);
  const ctx = c.getContext("2d");
  if (!ctx) return [];
  ctx.scale(S / w, S / w);
  ctx.fill(new Path2D(MARK_D), "evenodd");
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const inside: [number, number][] = [];
  for (let y = 0; y < c.height; y += 1)
    for (let x = 0; x < c.width; x += 1) if (data[(y * c.width + x) * 4 + 3] > 128) inside.push([x / S, y / S]);
  // tirage pseudo-aléatoire déterministe
  const out: [number, number][] = [];
  let seed = 7;
  for (let i = 0; i < count; i++) {
    seed = (seed * 16807) % 2147483647;
    out.push(inside[seed % inside.length]);
  }
  return out;
}

export function LivingLedger({ highlightId }: { highlightId?: string }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selected, setSelected] = useState<LedgerEntry | null>(null);
  const [audit, setAudit] = useState(false);
  const pts = useRef<Pt[]>([]);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "center center"] });

  useEffect(() => {
    let alive = true;
    fetch("/api/ledger")
      .then((r) => r.json())
      .then((d: { entries: LedgerEntry[] }) => alive && setEntries(d.entries ?? []))
      .catch(() => {})
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, []);

  // Construction des points
  useEffect(() => {
    if (!loaded) return;
    const targets = sampleMark(BASE + entries.length);
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    pts.current = targets.map(([tx, ty], i) => {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd());
      return {
        cx: 0.5 + Math.cos(a) * d * 0.62,
        cy: 0.5 + Math.sin(a) * d * 0.45,
        tx, ty,
        ph: rnd() * Math.PI * 2,
        sp: 0.4 + rnd() * 0.8,
        r: 0.6 + rnd() * 0.9,
        entry: i >= BASE ? entries[i - BASE] : undefined,
      };
    });
  }, [loaded, entries]);

  // Rendu canvas (pause hors écran)
  useEffect(() => {
    const cv = canvas.current;
    if (!cv || !loaded) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let visible = false;
    let W = 0, H = 0, dpr = 1;
    const [, , vw, vh] = MARK_VB.split(" ").map(Number);
    const ratio = vh / vw;

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(draw);
    });
    io.observe(cv);

    function draw(t: number) {
      raf = 0;
      if (!ctx) return;
      const m = reduced ? 1 : Math.min(1, Math.max(0, scrollYProgress.get() * 1.15));
      const e = m < 0.5 ? 4 * m * m * m : 1 - Math.pow(-2 * m + 2, 3) / 2;
      const size = Math.min(W * 0.9, (H * 0.92) / ratio);
      const ox = (W - size) / 2;
      const oy = (H - size * ratio) / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const time = reduced ? 0 : t / 1000;
      for (const p of pts.current) {
        const drift = (1 - e * 0.85) * 6;
        const x = (p.cx * W) * (1 - e) + (ox + p.tx * size) * e + Math.sin(time * p.sp + p.ph) * drift;
        const y = (p.cy * H) * (1 - e) + (oy + p.ty * size) * e + Math.cos(time * p.sp * 0.8 + p.ph) * drift;
        (p as Pt & { x?: number; y?: number }).x = x;
        (p as Pt & { x?: number; y?: number }).y = y;
        if (p.entry) {
          const hl = p.entry.id === highlightId;
          const pulse = 1 + Math.sin(time * 3 + p.ph) * 0.25;
          ctx.fillStyle = "rgba(255,79,26,0.25)";
          ctx.beginPath();
          ctx.arc(x, y, (hl ? 16 : 7) * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = hl ? "#ffc23d" : "#ff4f1a";
          ctx.beginPath();
          ctx.arc(x, y, hl ? 5 : 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(242,237,227,${0.5 + 0.45 * Math.sin(time * p.sp + p.ph) ** 2})`;
          ctx.fillRect(x, y, p.r * 2.1, p.r * 2.1);
        }
      }
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);
    const unsub = scrollYProgress.on("change", () => {
      if (reduced && !raf) raf = requestAnimationFrame(draw);
    });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      unsub();
    };
  }, [loaded, entries, reduced, scrollYProgress, highlightId]);

  const total = entries.reduce((s, e) => s + e.amount, 0);

  function onCanvasClick(ev: React.MouseEvent<HTMLCanvasElement>) {
    const r = ev.currentTarget.getBoundingClientRect();
    const mx = ev.clientX - r.left;
    const my = ev.clientY - r.top;
    let best: LedgerEntry | null = null;
    let bd = 18 * 18;
    for (const p of pts.current as (Pt & { x?: number; y?: number })[]) {
      if (!p.entry || p.x === undefined || p.y === undefined) continue;
      const d = (p.x - mx) ** 2 + (p.y - my) ** 2;
      if (d < bd) {
        bd = d;
        best = p.entry;
      }
    }
    setSelected(best);
  }

  return (
    <section ref={section} id="grand-livre" className="relative overflow-hidden bg-encre text-papier">
      <div className="container-bz py-24 lg:py-32">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="kicker text-papier/70">Le Grand Livre Vivant</p>
            <h2 className="display mt-6 text-display-md">
              Chaque point
              <br />
              <span className="serif-accent text-signal">compte.</span>
            </h2>
          </div>
          <div className="max-w-md space-y-3 text-papier/65">
            <p>
              Chaque point clair représente {PER_POINT} personnes touchées par nos actions. Chaque point{" "}
              <span className="font-semibold text-signal">orange</span> est un vrai don enregistré, cliquable.
            </p>
            <p className="text-sm text-papier/45">Anonymes par défaut. Aucun e-mail ni nom complet n&apos;est affiché.</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-papier/10 py-4 text-sm">
          <div className="flex flex-wrap gap-x-8 gap-y-2">
            <span>
              <strong className="display text-2xl">{PEOPLE.toLocaleString("fr-FR")}+</strong>{" "}
              <span className="text-papier/55">personnes touchées</span>
            </span>
            <span>
              <strong className="display text-2xl text-signal">{entries.length}</strong>{" "}
              <span className="text-papier/55">dons en ligne enregistrés</span>
            </span>
            {total > 0 && (
              <span>
                <strong className="display text-2xl">{formatEuros(total)}</strong>{" "}
                <span className="text-papier/55">collectés en ligne</span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setAudit((a) => !a)}
            aria-pressed={audit}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-papier/25 px-4 font-semibold transition-colors hover:bg-papier hover:text-encre"
          >
            {audit ? <Sparkles className="h-4 w-4" /> : <Table2 className="h-4 w-4" />}
            {audit ? "Vue constellation" : "Vue audit"}
          </button>
        </div>

        <div className="relative mt-6">
          {audit ? (
            <AuditTable entries={entries} />
          ) : (
            <div className="relative h-[70svh] min-h-[420px]">
              <canvas
                ref={canvas}
                onClick={onCanvasClick}
                className="absolute inset-0 h-full w-full cursor-crosshair"
                role="img"
                aria-label={`Constellation : ${BASE} points pour les personnes touchées et ${entries.length} points pour les dons enregistrés, formant la main du logo BZ Family.`}
              />
              <AnimatePresence>
                {selected && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 12 }}
                    className="absolute bottom-4 left-4 w-[min(92%,340px)] rounded-2xl bg-papier p-5 text-encre shadow-lift"
                  >
                    <button
                      onClick={() => setSelected(null)}
                      className="absolute right-3 top-3 rounded-full p-1 hover:bg-encre/10"
                      aria-label="Fermer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-encre/50">
                      Entrée n° {String(selected.n).padStart(4, "0")}
                    </p>
                    <p className="display mt-2 text-3xl">{selected.name ?? "Contribution anonyme"}</p>
                    <p className="mt-1 text-lg font-semibold">
                      {formatEuros(selected.amount)}
                      {selected.recurring ? " / mois" : ""}
                    </p>
                    <p className="mt-2 text-sm text-encre/60">
                      Affecté à : {selected.project}
                      <br />
                      {formatDate(selected.date)}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
              {loaded && entries.length === 0 && (
                <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
                  <p className="rounded-full bg-papier/10 px-4 py-2 text-sm text-papier/70 backdrop-blur">
                    Le registre en ligne vient d&apos;ouvrir : le prochain point orange, ce sera peut-être le tien.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Magnetic>
            <DonateButton className="inline-flex h-16 items-center rounded-full bg-signal px-8 text-base font-bold text-white transition-colors hover:bg-papier hover:text-encre">
              Allumer mon point
            </DonateButton>
          </Magnetic>
          <span className="text-sm text-papier/50">Après ton don, tu reçois ton certificat d&apos;impact numéroté.</span>
        </div>
      </div>
    </section>
  );
}

function AuditTable({ entries }: { entries: LedgerEntry[] }) {
  const [project, setProject] = useState("Tous");
  const [year, setYear] = useState("Toutes");
  const projects = useMemo(() => ["Tous", ...new Set(entries.map((e) => e.project))], [entries]);
  const years = useMemo(() => ["Toutes", ...new Set(entries.map((e) => e.date.slice(0, 4)))], [entries]);
  const rows = entries
    .filter((e) => (project === "Tous" || e.project === project) && (year === "Toutes" || e.date.startsWith(year)))
    .slice()
    .reverse();

  const select = "h-10 rounded-full border border-papier/20 bg-encre px-4 text-sm";
  return (
    <div className="min-h-[50svh]" data-lenis-prevent>
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="f-project">Projet</label>
        <select id="f-project" className={select} value={project} onChange={(e) => setProject(e.target.value)}>
          {projects.map((p) => <option key={p}>{p}</option>)}
        </select>
        <label className="sr-only" htmlFor="f-year">Année</label>
        <select id="f-year" className={select} value={year} onChange={(e) => setYear(e.target.value)}>
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
      </div>
      <div className="max-h-[60svh] overflow-auto rounded-2xl border border-papier/10">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-ink-2 text-xs uppercase tracking-[0.15em] text-papier/50">
            <tr>
              <th className="px-4 py-3">N°</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Donateur</th>
              <th className="px-4 py-3">Affectation</th>
              <th className="px-4 py-3 text-right">Montant</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-papier/50">
                  Aucun don en ligne enregistré pour ce filtre.
                </td>
              </tr>
            ) : (
              rows.map((e) => (
                <tr key={e.id} className={cn("border-t border-papier/10")}>
                  <td className="px-4 py-3 tabular-nums text-papier/50">{String(e.n).padStart(4, "0")}</td>
                  <td className="px-4 py-3">{formatDate(e.date)}</td>
                  <td className="px-4 py-3">{e.name ?? "Anonyme"}</td>
                  <td className="px-4 py-3 text-papier/75">{e.project}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatEuros(e.amount)}
                    {e.recurring ? "/mois" : ""}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-papier/45">
        Registre des dons payés en ligne. Les dons en espèces ou par virement figurent dans les comptes annuels,
        disponibles sur demande.
      </p>
    </div>
  );
}
