"use client";

/**
 * Orbit Hero — BZ Family
 * Inspiré du composant « Orbit Cards Hero » : un anneau 3D de panneaux courbes
 * tourne autour du logo (la main BZ), entouré du titre, des CTA et de deux
 * cartes « rendez-vous ». Scène fixe 1440×981 mise à l'échelle (lg+),
 * version empilée en dessous. Aucune ressource externe.
 */
import Link from "next/link";
import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { ArrowUpRight, BookOpen, CalendarDays, Languages, Package, Trophy, Users } from "lucide-react";
import { BrandMark } from "@/components/shared/Brand";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { Magnetic } from "@/components/motion/Magnetic";
import { Counter } from "@/components/motion/Counter";
import { IMG } from "@/lib/content/fallback";
import { cn } from "@/lib/utils";
import s from "./orbit-hero.module.css";

/* ─── Contenu ─────────────────────────────────────────────── */
const TITLE_1 = "Ensemble, faisons grandir";
const TITLE_2 = "notre quartier.";
const SUBTITLE = [
  "Aide aux devoirs, jeunesse, ateliers de français, colis alimentaires et tournois de quartier.",
  "Des habitants qui agissent, pour les habitants.",
];
const EVENT_L = { kicker: "Prochain rendez-vous", title: "Tournoi Inter-Quartier", meta: "31 déc. · Gymnase André Erbland" };
const EVENT_R = { kicker: "Le même soir", title: "Soirée du Nouvel An", meta: "Gratuit · dès 19h · Salle de la Doller" };

type CardExtra = { tone: string; icon: ReactNode; title: string; text: string };
type PanelDef =
  | { phi: number; arc: number; y: number; h: number; kind: "card"; extra: CardExtra }
  | { phi: number; arc: number; y: number; h: number; kind: "tile"; src: string; pos?: string }
  | { phi: number; arc: number; y: number; h: number; kind: "glass" | "drk" | "sig" };

const TONES = { bleu: "#2563eb", braise: "#ff4f1a", jaune: "#ffc23d", papier: "#e8e1d3", vert: "#cfe9b4", ciel: "#dbeafe" };

/* [angle, arc, y, hauteur] — même géométrie que le composant d'origine */
const PANELS: PanelDef[] = [
  { phi: -18.1, arc: 33.5, y: -34.3, h: 84.2, kind: "card", extra: { tone: TONES.bleu, icon: <BookOpen />, title: "Aide aux devoirs", text: "Du primaire au lycée." } },
  { phi: -4.9, arc: 29.2, y: 102, h: 74.5, kind: "card", extra: { tone: TONES.jaune, icon: <Users />, title: "Jeunesse", text: "Écoute, projets." } },
  { phi: 47.3, arc: 38.9, y: 43.6, h: 74.1, kind: "card", extra: { tone: TONES.vert, icon: <Languages />, title: "Français", text: "Ateliers entre mamans." } },
  { phi: -41.5, arc: 29.6, y: 86.4, h: 89.7, kind: "tile", src: IMG.jeunes },
  { phi: 44.3, arc: 29, y: 157.6, h: 75.6, kind: "tile", src: IMG.sport, pos: "60% 40%" },
  { phi: -103.8, arc: 24, y: -30, h: 92, kind: "card", extra: { tone: TONES.ciel, icon: <Package />, title: "Colis", text: "Pour les familles." } },
  { phi: 112.6, arc: 20.8, y: -22, h: 90, kind: "drk" },
  { phi: -105.2, arc: 21, y: 90.9, h: 73, kind: "tile", src: IMG.colis },
  { phi: -127.3, arc: 16, y: 72.5, h: 78, kind: "sig" },
  { phi: 115.5, arc: 32, y: 120, h: 70, kind: "card", extra: { tone: TONES.braise, icon: <Trophy />, title: "Liga del Pueblo", text: "Street football." } },
  { phi: 150, arc: 22, y: -30, h: 92, kind: "card", extra: { tone: TONES.jaune, icon: <CalendarDays />, title: "31.12", text: "Tournoi + soirée." } },
  { phi: 178, arc: 26, y: 70, h: 84, kind: "tile", src: IMG.fete },
  { phi: -150, arc: 22, y: -25, h: 100, kind: "glass" },
  { phi: -175, arc: 18, y: 150, h: 50, kind: "glass" },
];

const R = 339;
const MAXSTEP = 3.4;
const RAD = Math.PI / 180;

function PanelFace({ p, w }: { p: PanelDef; w: number }) {
  const style: CSSProperties = { width: w, height: p.h };
  if (p.kind === "card") {
    return (
      <div className={cn(s.pn, s.glass)} style={style}>
        <div className={s.ct}>
          <i className={s.ic} style={{ background: p.extra.tone, color: p.extra.tone === TONES.bleu ? "#fff" : undefined }}>
            {p.extra.icon}
          </i>
          <b className={s.pt} style={{ top: p.h / 2 - 22 }}>
            {p.extra.title}
          </b>
          <small className={s.ps} style={{ top: p.h / 2 + 5 }}>
            {p.extra.text}
          </small>
        </div>
      </div>
    );
  }
  if (p.kind === "tile") {
    return <div className={cn(s.pn, s.tile)} style={{ ...style, backgroundImage: `url(${p.src})`, backgroundPosition: p.pos ?? "50% 40%" }} />;
  }
  return <div className={cn(s.pn, s[p.kind])} style={style} />;
}

/** Un panneau découpé en fines bandes posées sur un cylindre : il se courbe. */
function Panel({ p }: { p: PanelDef }) {
  const n = Math.ceil(p.arc / MAXSTEP);
  const d = p.arc / n;
  const W = R * p.arc * RAD;
  const slice = W / n;
  const chord = 2 * R * Math.sin((d * RAD) / 2) + 1.2;
  const z = R * Math.cos((d * RAD) / 2);
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const a = p.phi - p.arc / 2 + d * (i + 0.5);
        return (
          <div
            key={i}
            className={s.st}
            style={{
              width: chord,
              height: p.h,
              left: -chord / 2,
              top: p.y - p.h / 2,
              transform: `rotateY(${a.toFixed(3)}deg) translateZ(${z.toFixed(2)}px)`,
            }}
          >
            <div style={{ position: "absolute", top: 0, left: -(i * slice) - (chord - slice) / 2 }}>
              <PanelFace p={p} w={W} />
            </div>
          </div>
        );
      })}
    </>
  );
}

function useOrbitScale(root: RefObject<HTMLDivElement | null>, varName: string, base: number) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => el.style.setProperty(varName, String(e.contentRect.width / base)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [root, varName, base]);
}

/** Cadrage mobile : zoom + léger décalage vertical pour main entière sans vide excessif. */
function useMobileOrbitFrame(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const PAD_TOP = 8;
    const PAD_BOTTOM = 10;

    const centerHand = () => {
      const mark = el.querySelector<SVGElement>("svg");
      if (!mark) return;
      const o = el.getBoundingClientRect();
      const m = mark.getBoundingClientRect();
      const innerH = o.height - PAD_TOP - PAD_BOTTOM;
      const cy = m.top + m.height / 2 - (o.top + PAD_TOP);
      const shift = innerH / 2 - cy;
      const clamped = Math.max(-36, Math.min(36, shift));
      el.style.setProperty("--oh-my", `${clamped}px`);
    };

    const frame = () => {
      el.style.setProperty("--oh-ms", String(el.clientWidth / 800));
      requestAnimationFrame(() => {
        centerHand();
        requestAnimationFrame(centerHand);
      });
    };

    const ro = new ResizeObserver(frame);
    ro.observe(el);
    frame();
    return () => ro.disconnect();
  }, [root]);
}

function useOrbitSpin(
  root: RefObject<HTMLDivElement | null>,
  spin: RefObject<HTMLDivElement | null>,
  panelEls: RefObject<(HTMLDivElement | null)[]>,
  panels: PanelDef[],
  ringSeconds: number,
) {
  useEffect(() => {
    const el = root.current;
    const sp = spin.current;
    if (!el || !sp) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const still = reduced || /[?&]still/.test(window.location.search);
    if (still) el.classList.add(s.still);
    const speed = 360 / ringSeconds;
    const back: (boolean | null)[] = panels.map(() => null);

    const place = (a: number) => {
      sp.style.transform = `rotateY(${a.toFixed(2)}deg)`;
      panels.forEach((p, i) => {
        const b = Math.cos((p.phi + a) * RAD) < 0.02;
        if (b !== back[i]) {
          back[i] = b;
          panelEls.current[i]?.classList.toggle(s.bk, b);
        }
      });
    };
    place(still ? 18 : 0);
    if (still) return;

    let raf = 0;
    let angle = 0;
    let last = performance.now();
    let visible = false;
    const loop = (now: number) => {
      angle += ((now - last) / 1000) * speed;
      last = now;
      place(angle);
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(el);
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [root, spin, panelEls, panels, ringSeconds]);
}

function OrbitRingScene({
  spin,
  panelEls,
  panels,
  pathSize,
  sceneClassName,
}: {
  spin: RefObject<HTMLDivElement | null>;
  panelEls: RefObject<(HTMLDivElement | null)[]>;
  panels: PanelDef[];
  pathSize: number;
  sceneClassName?: string;
}) {
  return (
    <div className={cn(s.scene, sceneClassName)} aria-hidden>
      <div className={s.world}>
        <BrandMark className={s.mark} title="" />
        <div className={s.ringwrap}>
          <div className={s.orb}>
            <div
              className={s.path}
              style={{ width: pathSize, height: pathSize, left: -(R + 3), top: -(R + 3), transform: "translateY(-52px) rotateX(90deg)" }}
            />
            <div className={s.spin} ref={spin}>
              {panels.map((p, i) => (
                <div
                  key={i}
                  className={s.pnl}
                  ref={(el) => {
                    panelEls.current[i] = el;
                  }}
                >
                  <Panel p={p} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export interface OrbitHeroProps {
  /** Secondes pour un tour complet de l'anneau. */
  ringSeconds?: number;
  className?: string;
}

export function OrbitHero({ ringSeconds = 46, className }: OrbitHeroProps) {
  const root = useRef<HTMLDivElement>(null);
  const spin = useRef<HTMLDivElement>(null);
  const panelEls = useRef<(HTMLDivElement | null)[]>([]);
  const mobileRoot = useRef<HTMLDivElement>(null);
  const mobileSpin = useRef<HTMLDivElement>(null);
  const mobilePanelEls = useRef<(HTMLDivElement | null)[]>([]);
  const panels = useMemo(() => PANELS, []);

  useOrbitScale(root, "--oh-s", 1440);
  useMobileOrbitFrame(mobileRoot);
  useOrbitSpin(root, spin, panelEls, panels, ringSeconds);
  useOrbitSpin(mobileRoot, mobileSpin, mobilePanelEls, panels, ringSeconds);

  const pathSize = 2 * (R + 3);

  return (
    <section className={cn("relative pt-20", className)}>
      {/* ─── Desktop : scène 3D ─── */}
      <div ref={root} className={cn(s.root, "hidden lg:block")}>
        <div className={s.stage}>
          <h1 className={cn(s.abs, s.h1)}>
            <span className={s.l1}>{TITLE_1}</span>
            <span className={s.l2}>{TITLE_2}</span>
          </h1>
          <p className={cn(s.abs, s.sub)}>
            {SUBTITLE[0]}
            <br />
            {SUBTITLE[1]}
          </p>
          <div className={cn(s.abs, s.ctas)}>
            <Magnetic>
              <DonateButton className="group inline-flex h-14 items-center gap-3 rounded-full bg-signal pl-7 pr-2.5 text-[15px] font-bold text-white shadow-[0_10px_24px_-12px_rgba(37,99,235,0.6)] transition-colors hover:bg-encre hover:text-papier">
                Faire un don
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-encre text-papier transition-colors group-hover:bg-signal group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </DonateButton>
            </Magnetic>
            <Magnetic strength={0.2}>
              <Link
                href="/partenaires#mecenat"
                data-cursor="Dossier"
                className="inline-flex h-14 items-center rounded-full bg-card px-7 text-[15px] font-semibold shadow-[inset_0_0_0_1px_rgba(13,12,10,0.12),0_6px_18px_-12px_rgba(13,12,10,0.25)] transition-colors hover:bg-encre hover:text-papier"
              >
                Dossier mécénat
              </Link>
            </Magnetic>
          </div>

          <svg className={cn(s.abs, s.lines)} viewBox="0 0 1440 981" aria-hidden>
            <path className={s.base} style={{ "--len": "260" } as CSSProperties} d="M215 528C215 600 262 660 425 690" />
            <path className={s.base} style={{ "--len": "240" } as CSSProperties} d="M1228 608C1226 660 1186 700 1020 712" />
            <path className={s.pulse} d="M215 528C215 600 262 660 425 690" />
            <path className={cn(s.pulse, s.pulseR)} d="M1228 608C1226 660 1186 700 1020 712" />
          </svg>

          <OrbitRingScene spin={spin} panelEls={panelEls} panels={panels} pathSize={pathSize} sceneClassName={s.abs} />

          <Link href="/evenements/tournoi-inter-quartier-2026" className={cn(s.card, s.cardL)} data-cursor="Voir">
            <div className={s.float}>
              <span className={s.wave} aria-hidden>
                <b /><b /><b /><b /><b />
              </span>
              <p className={s.kick}>{EVENT_L.kicker}</p>
              <p className={s.ctitle}>{EVENT_L.title}</p>
              <p className={s.cmeta}>{EVENT_L.meta}</p>
            </div>
          </Link>
          <Link href="/evenements/soiree-nouvel-an-2026" className={cn(s.card, s.cardR)} data-cursor="Voir">
            <div className={s.float}>
              <span className={s.dots} aria-hidden>
                <i style={{ background: "#2563eb" }} />
                <i style={{ background: "#ff4f1a" }} />
                <i style={{ background: "#ffc23d" }} />
                <i style={{ background: "#0d0c0a" }} />
                <i style={{ background: "#fff", boxShadow: "0 4px 12px -4px rgba(0,0,0,.2), 0 0 0 2px #fbf8f2" }}>+</i>
              </span>
              <p className={s.kick}>{EVENT_R.kicker}</p>
              <p className={s.ctitle}>{EVENT_R.title}</p>
              <p className={s.cmeta}>{EVENT_R.meta}</p>
            </div>
          </Link>

          <div className={cn(s.abs, s.badge)} aria-hidden>
            <svg className={s.badgeRing} viewBox="0 0 96 96">
              <defs>
                <path id="bz-circ" d="M48 48m-38 0a38 38 0 1 1 76 0a38 38 0 1 1 -76 0" />
              </defs>
              <text>
                <textPath href="#bz-circ" startOffset="0" textLength="236">
                  BOURTZWILLER • MULHOUSE • ENSEMBLE —
                </textPath>
              </text>
            </svg>
            <BrandMark className={s.badgeMark} title="" />
          </div>

          <div className={cn(s.abs, s.tl, s.corner)}>
            <span className={cn("block", s.tlLine)} />
            <p className={s.big}>
              <Counter value={5000} suffix="+" />
            </p>
            <p className={s.tlTxt}>personnes touchées par nos actions</p>
            <p className={s.tlLinks}>
              <Link href="/mentions-legales" className="link-underline">Mentions légales</Link>
              <Link href="/faire-un-don#transparence" className="link-underline">Où va l&apos;argent</Link>
            </p>
          </div>
          <div className={cn(s.abs, s.br, s.corner)}>
            <svg className={s.brStar} viewBox="-11 -12 22 24" aria-hidden>
              <path d="M0-12C.8-3.2 2.4-1.2 10 0C2.4 1.2.8 3.2 0 12C-.8 3.2-2.4 1.2-10 0C-2.4-1.2-.8-3.2 0-12Z" fill="#ff4f1a" />
            </svg>
            <p className={s.brTxt}>Le quartier, c&apos;est nous.</p>
          </div>
        </div>
      </div>

      {/* ─── Mobile / tablette : version empilée ─── */}
      <div className={cn(s.mobile, "container-bz overflow-x-clip pb-16 pt-10 lg:hidden")}>
        <h1 className="text-center">
          <span className="display block text-[clamp(3rem,13vw,5.5rem)] leading-[0.86]">{TITLE_1}</span>
          <span className="serif-accent block text-[clamp(3rem,13vw,5.5rem)] leading-[0.95] text-signal-deep">{TITLE_2}</span>
        </h1>
        <p className="mx-auto mt-6 mb-1 max-w-md text-center text-[17px] leading-relaxed text-encre/65">
          {SUBTITLE[0]} {SUBTITLE[1]}
        </p>
        <div ref={mobileRoot} className={s.mOrbit} aria-hidden>
          <div className={s.mOrbitStage}>
            <OrbitRingScene spin={mobileSpin} panelEls={mobilePanelEls} panels={panels} pathSize={pathSize} sceneClassName={s.sceneMobile} />
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {[
            { e: EVENT_L, href: "/evenements/tournoi-inter-quartier-2026", rot: "-rotate-2" },
            { e: EVENT_R, href: "/evenements/soiree-nouvel-an-2026", rot: "rotate-2" },
          ].map(({ e, href, rot }) => (
            <Link key={href} href={href} className={cn("block rounded-3xl bg-card p-6 shadow-card", rot)}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-signal-deep">{e.kicker}</p>
              <p className="display mt-2 text-3xl">{e.title}</p>
              <p className="mt-1 text-sm text-encre/60">{e.meta}</p>
            </Link>
          ))}
        </div>

        <div className="mt-10 border-t border-encre/10 pt-6">
          <p className="display text-5xl">
            <Counter value={5000} suffix="+" />
          </p>
          <p className="mt-1 text-encre/60">personnes touchées par nos actions</p>
          <p className="mt-3 flex flex-wrap gap-4 text-sm font-semibold">
            <Link href="/mentions-legales" className="link-underline">Mentions légales</Link>
            <Link href="/faire-un-don#transparence" className="link-underline">Où va l&apos;argent</Link>
          </p>
          <div className="mt-8 flex max-w-md flex-col gap-3 sm:flex-row sm:justify-start">
            <DonateButton className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-signal px-7 font-bold text-white">
              Faire un don <ArrowUpRight className="h-4 w-4" />
            </DonateButton>
            <Link href="/partenaires#mecenat" className="inline-flex h-14 items-center justify-center rounded-full border border-encre/15 bg-card px-7 font-semibold">
              Dossier mécénat
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default OrbitHero;
