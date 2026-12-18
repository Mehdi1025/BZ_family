"use client";

/**
 * BD au scroll — BZ Family
 * Adaptation d'« Inkwell Scroll Comic » : trois cases encrées, une couleur
 * d'accent (orange signal), une caméra. La case I s'ouvre comme une page, la
 * caméra recule, des médaillons glissent depuis les côtés, les légendes se
 * tapent à la machine au fil du scroll. Le médaillon visage devient la case II,
 * le soleil se lève derrière le gymnase de la case III, puis la caméra plonge
 * dans le disque orange qui inonde l'écran : c'est l'écran final.
 *
 * Différences avec l'original : piloté par le scroll de la PAGE (pas de scroll
 * interne, compatible Lenis), boucle d'animation en pause hors écran, aucune
 * ressource externe, version statique pour prefers-reduced-motion.
 */
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { Magnetic } from "@/components/motion/Magnetic";
import {
  COMIC_ASSETS_READY,
  DISC,
  SUN,
  comicAssets,
  comicCaptions,
  comicLabels,
  comicOutro,
  comicTitle,
  type ComicImage,
} from "@/lib/content/comic";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import s from "./bz-scroll-comic.module.css";

/* ─── Timeline ──────────────────────────────────────────────── */
export const bzcClamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const bzcSpan = (p: number, a: number, b: number) => bzcClamp((p - a) / (b - a));
export const bzcEaseOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const bzcEaseInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const bzcLerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const bzcDamp = (dt: number, tau: number) => 1 - Math.exp(-dt / tau);
export const bzcTyped = (len: number, t: number) => Math.round(len * bzcClamp(t));

export const BZC_BEATS = {
  pullBack: [0, 0.1],
  cap: [
    [0, 0.05],
    [0.19, 0.25],
    [0.42, 0.47],
    [0.47, 0.53],
    [0.68, 0.73],
    [0.75, 0.8],
  ],
  handIn: [0.07, 0.13],
  faceIn: [0.14, 0.2],
  aOut: [0.28, 0.38],
  faceGrow: [0.3, 0.42],
  bOut: [0.55, 0.61],
  cIn: [0.6, 0.68],
  moonRise: [0.61, 0.74],
  bootIn: [0.71, 0.77],
  push: [0.8, 0.93],
  flood: [0.88, 0.95],
  outro: [0.94, 0.995],
} as const;

/** Caméra : place une image (iw×ih) pour couvrir le cadre (fw×fh) au zoom z, centrée sur son point focal. */
export function bzcCover(iw: number, ih: number, fw: number, fh: number, z: number, fx: number, fy: number) {
  const sc = Math.max(fw / iw, fh / ih) * z;
  const w = iw * sc;
  const h = ih * sc;
  const x = bzcClamp(fw / 2 - fx * w, fw - w, 0);
  const y = bzcClamp(fh / 2 - fy * h, fh - h, 0);
  return { x, y, w, h };
}

type Box = { x: number; y: number; w: number; h: number };
const A_IMG = comicAssets.terrain as ComicImage;
const B_IMG = comicAssets.declic as ComicImage;
const C_IMG = comicAssets.rdv as ComicImage;
const FALLBACK = !COMIC_ASSETS_READY;

export function BzScrollComic({ className }: { className?: string }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const calage = React.useSyncExternalStore(
    () => () => {},
    () => /[?&]calage/.test(window.location.search),
    () => false
  );

  if (reduced) return <StaticComic className={className} />;
  return <AnimatedComic className={className} calage={calage} />;
}

function AnimatedComic({ className, calage }: { className?: string; calage: boolean }) {
  const sectionRef = React.useRef<HTMLElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const aRef = React.useRef<HTMLDivElement | null>(null);
  const bRef = React.useRef<HTMLDivElement | null>(null);
  const cRef = React.useRef<HTMLDivElement | null>(null);
  const capRefs = React.useRef<(HTMLParagraphElement | null)[]>([]);
  const typedRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const discRef = React.useRef<HTMLDivElement | null>(null);
  const outroRef = React.useRef<HTMLDivElement | null>(null);
  const chRef = React.useRef<HTMLSpanElement | null>(null);
  const hintRef = React.useRef<HTMLSpanElement | null>(null);
  const calageP = React.useRef<number | null>(null);

  React.useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const A = aRef.current;
    const Bp = bRef.current;
    const C = cRef.current;
    const disc = discRef.current;
    const outroEl = outroRef.current;
    if (!section || !stage || !A || !Bp || !C || !disc || !outroEl) return;

    const q = (el: Element, sel: string) => el.querySelector(sel) as HTMLElement;
    const aCam = q(A, "[data-cam]");
    const bCam = q(Bp, "[data-cam]");
    const cCam = q(C, "[data-cam]");
    const aImg = q(A, "[data-img]");
    const bImg = q(Bp, "[data-img]");
    const cImg = q(C, "[data-img]");
    const sun = q(C, "[data-sun]");
    const discMark = q(C, "[data-discmark]");
    const title = q(A, "[data-title]");
    const titleChars = Array.from(title.querySelectorAll("[data-ch]")) as HTMLElement[];
    const hand = q(A, "[data-hand]");
    const boot = q(C, "[data-boot]");
    const B = BZC_BEATS;

    let W = 0;
    let H = 0;
    let G = 32;
    let portrait = false;
    let wide: Box = { x: 0, y: 0, w: 0, h: 0 };
    let tall: Box = { x: 0, y: 0, w: 0, h: 0 };
    let insetW = 0;

    const capPlace = () => {
      const narrowB = W < tall.w + 2 * 280 + G * 2;
      return [
        { p: A, l: null, t: 0.06, r: 0.04, b: null, mw: portrait ? 0.6 : 0.36 },
        { p: A, l: portrait ? 0.08 : 0.3, t: null, r: null, b: 0.06, mw: portrait ? 0.62 : 0.34 },
        narrowB
          ? { p: Bp, l: 0.05, t: 0.05, r: null, b: null, mw: 0.7 }
          : { p: Bp, l: -0.04, t: 0.22, r: null, b: null, mw: 0.5, outside: "left" },
        narrowB
          ? { p: Bp, l: null, t: null, r: 0.05, b: 0.05, mw: 0.8 }
          : { p: Bp, l: null, t: null, r: -0.04, b: 0.16, mw: 0.62, outside: "right" },
        { p: C, l: 0.04, t: 0.06, r: null, b: null, mw: portrait ? 0.5 : 0.28 },
        { p: C, l: 0.04, t: null, r: null, b: 0.06, mw: portrait ? 0.5 : 0.3 },
      ] as { p: HTMLElement; l: number | null; t: number | null; r: number | null; b: number | null; mw: number; outside?: string }[];
    };

    const placeCaps = () => {
      const pl = capPlace();
      capRefs.current.forEach((el, i) => {
        const c = pl[i];
        if (!el || !c) return;
        const pw = c.p === Bp ? tall.w : wide.w;
        const ph = c.p === Bp ? tall.h : wide.h;
        const mw = c.outside ? Math.min(300, (W - tall.w) / 2 - G - 12) : pw * c.mw;
        el.style.maxWidth = Math.max(150, mw) + "px";
        el.style.width = "max-content";
        const bw = el.offsetWidth;
        const bh = el.offsetHeight;
        let x: number;
        let y: number;
        if (c.outside === "left") x = -bw - 22;
        else if (c.outside === "right") x = pw + 22;
        else x = c.l !== null ? c.l * pw : pw - (c.r || 0) * pw - bw;
        if (c.t !== null) y = c.t * ph;
        else y = ph - (c.b || 0) * ph - bh;
        if (i === 0 && portrait) {
          const fs = parseFloat(title.style.fontSize) || 60;
          x = pw * 0.05;
          y = ph * 0.06 + fs * 0.08 + fs * 1.0 + 10;
        }
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      });
    };

    const layout = () => {
      const r = stage.getBoundingClientRect();
      W = r.width;
      H = r.height;
      G = W < 640 ? 16 : 32;
      portrait = W < H * 0.9;
      section.style.setProperty("--g", G + "px");
      // le Header fixe occupe le haut de l'écran
      const top = W < 640 ? 120 : 128;
      const bottom = W < 640 ? 44 : 40;
      const aw = W - G * 2;
      const ah = H - top - bottom;
      let fw = Math.min(aw, ah * 1.5);
      let fh = fw / 1.5;
      if (portrait) {
        fw = aw;
        fh = Math.min(ah, fw * 1.3);
      }
      wide = { x: (W - fw) / 2, y: top + (ah - fh) / 2, w: fw, h: fh };
      let tw = Math.min(aw, ah * 0.72);
      let th = tw / 0.72;
      if (portrait) {
        tw = aw;
        th = Math.min(ah, tw * 1.35);
      }
      tall = { x: (W - tw) / 2, y: top + (ah - th) / 2, w: tw, h: th };
      insetW = Math.max(92, Math.min(wide.w * (portrait ? 0.3 : 0.2), 230));
      section.style.setProperty("--cap-fs", (W < 640 ? 12 : W < 1100 ? 13 : 14) + "px");
      for (const P of [A, C]) {
        P.style.width = wide.w + "px";
        P.style.height = wide.h + "px";
      }
      for (const el of [hand, boot]) {
        el.style.width = insetW + "px";
        el.style.height = insetW * 1.035 + "px";
      }
      title.style.fontSize = "100px";
      const tw0 = title.getBoundingClientRect().width || 300;
      title.style.fontSize = Math.min((wide.w * (portrait ? 0.78 : 0.5) * 100) / tw0, wide.h * 0.3) + "px";
      const ts = parseFloat(title.style.fontSize);
      title.style.transform = `translate3d(${(wide.w * 0.05).toFixed(1)}px,${(wide.h * 0.06 + ts * 0.08).toFixed(1)}px,0)`;
      outroEl.style.top = H * 0.3 + "px";
      const ot = q(outroEl, "[data-outro-t]");
      ot.style.fontSize = Math.min(W * (portrait ? 0.1 : 0.062), H * 0.11) + "px";
      placeCaps();
    };

    const ro = new ResizeObserver(layout);
    ro.observe(stage);
    layout();
    document.fonts?.ready.then(layout);

    const cam = (camEl: HTMLElement, img: HTMLElement, I: ComicImage, fw: number, fh: number, z: number, fx: number, fy: number) => {
      const c = bzcCover(I.w, I.h, fw, fh, z, fx, fy);
      camEl.style.width = c.w + "px";
      camEl.style.height = c.h + "px";
      camEl.style.transform = `translate3d(${c.x.toFixed(2)}px,${c.y.toFixed(2)}px,0)`;
      img.style.width = c.w + "px";
      img.style.height = c.h + "px";
      return c;
    };
    const place = (el: HTMLElement, x: number, y: number, extra = "") => {
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${extra}`;
    };

    let p = 0;
    let t0 = 0;
    let last = performance.now();
    let raf = 0;
    let visible = false;

    const readTarget = () => {
      if (calage && calageP.current !== null) return calageP.current;
      const rect = section.getBoundingClientRect();
      const max = rect.height - window.innerHeight;
      return max > 0 ? bzcClamp(-rect.top / max) : 0;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = readTarget();
      p = p + (target - p) * bzcDamp(dt, 0.18);
      if (!t0) t0 = now;
      const intro = bzcClamp((now - t0) / 1000 / 2.2);

      // ── Case I : s'ouvre comme une page, la caméra recule ──
      const open = bzcEaseOut(bzcSpan(intro, 0.02, 0.4));
      const aOut = bzcEaseInOut(bzcSpan(p, B.aOut[0], B.aOut[1]));
      A.style.clipPath = open < 1 ? `inset(0 0 ${((1 - open) * 100).toFixed(2)}% 0)` : "";
      place(A, wide.x, wide.y - aOut * (wide.y + wide.h + 40), ` rotateX(${(aOut * 32).toFixed(2)}deg)`);
      A.style.visibility = aOut >= 1 ? "hidden" : "visible";
      const zA =
        bzcLerp(1.3, 1.12, bzcEaseOut(bzcSpan(intro, 0.05, 0.9))) -
        0.12 * bzcEaseInOut(bzcSpan(p, B.pullBack[0], B.pullBack[1])) +
        0.06 * bzcSpan(p, B.pullBack[1], B.aOut[1]);
      cam(aCam, aImg, A_IMG, wide.w, wide.h, zA, A_IMG.fx, A_IMG.fy);
      titleChars.forEach((ch, i) => {
        const k = bzcEaseOut(bzcSpan(intro, 0.3 + i * 0.04, 0.6 + i * 0.04));
        ch.style.opacity = String(k);
        ch.style.transform = `translate3d(0,${((1 - k) * 0.25).toFixed(3)}em,0)`;
      });
      const handK = bzcEaseOut(bzcSpan(p, B.handIn[0], B.handIn[1]));
      place(
        hand,
        -Math.min(insetW * 0.22, wide.x - 8) - (1 - handK) * (wide.x + insetW * 1.2),
        wide.h * 0.5,
        ` rotate(${((1 - handK) * -10 - 2).toFixed(2)}deg)`
      );
      hand.style.visibility = handK > 0 ? "visible" : "hidden";

      // ── Le médaillon visage, qui devient la case II ──
      const faceK = bzcEaseOut(bzcSpan(p, B.faceIn[0], B.faceIn[1]));
      const grow = bzcEaseInOut(bzcSpan(p, B.faceGrow[0], B.faceGrow[1]));
      const bOut = bzcEaseInOut(bzcSpan(p, B.bOut[0], B.bOut[1]));
      const iw = insetW * 1.05;
      const ih = iw * 1.25;
      const ix = wide.x + wide.w - iw + Math.min(iw * 0.22, W - wide.x - wide.w - 8) + (1 - faceK) * (W - wide.x - wide.w + iw * 1.2);
      const iy = wide.y + wide.h * 0.36;
      const bx = bzcLerp(ix, tall.x, grow);
      const by = bzcLerp(iy, tall.y, grow) - bOut * (tall.y + tall.h + 40);
      const bw = bzcLerp(iw, tall.w, grow);
      const bh = bzcLerp(ih, tall.h, grow);
      Bp.style.width = bw + "px";
      Bp.style.height = bh + "px";
      place(Bp, bx, by, ` rotate(${((1 - grow) * 3).toFixed(2)}deg) rotateX(${(bOut * 28).toFixed(2)}deg)`);
      Bp.style.visibility = faceK > 0 && bOut < 1 ? "visible" : "hidden";
      const zB = bzcLerp(2.1, 1.0, grow) + 0.05 * bzcSpan(p, B.faceGrow[1], B.bOut[0]);
      cam(bCam, bImg, B_IMG, bw, bh, zB, bzcLerp(0.62, B_IMG.fx, grow), bzcLerp(0.3, B_IMG.fy, grow));

      // ── Case III : arrive, le soleil se lève derrière le gymnase ──
      const cIn = bzcEaseOut(bzcSpan(p, B.cIn[0], B.cIn[1]));
      const pushT = bzcSpan(p, B.push[0], B.push[1]);
      const push = pushT * pushT;
      const aim = bzcEaseInOut(pushT);
      place(C, wide.x, wide.y + (1 - cIn) * (H - wide.y + 40), ` rotateX(${((1 - cIn) * -18).toFixed(2)}deg)`);
      C.style.visibility = cIn > 0 ? "visible" : "hidden";
      const zC = 1.0 + 1.6 * push;
      const cc = cam(cCam, cImg, C_IMG, wide.w, wide.h, zC, bzcLerp(C_IMG.fx, DISC.x, aim), bzcLerp(C_IMG.fy, DISC.y, aim));
      const blur = bzcSpan(pushT, 0.25, 1) * 9;
      const blurF = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "";
      cImg.style.filter = FALLBACK ? `grayscale(1) contrast(1.7) brightness(.92) ${blurF}` : blurF;
      const rise = bzcEaseOut(bzcSpan(p, B.moonRise[0], B.moonRise[1]));
      sun.style.width = cc.w * SUN.s + "px";
      sun.style.height = cc.w * SUN.s + "px";
      sun.style.filter = blurF;
      place(sun, cc.w * SUN.x, cc.h * SUN.y + (1 - rise) * cc.h * 0.62);
      // disque peint sur la façade (photos provisoires) ou repère de calage
      const r0 = DISC.r * cc.w;
      discMark.style.width = r0 * 2 + "px";
      discMark.style.height = r0 * 2 + "px";
      place(discMark, cc.w * DISC.x - r0, cc.h * DISC.y - r0);
      discMark.style.filter = calage ? "" : blurF;
      const bootK = bzcEaseOut(bzcSpan(p, B.bootIn[0], B.bootIn[1]));
      place(
        boot,
        wide.w - insetW + Math.min(insetW * 0.22, W - wide.x - wide.w - 8) + (1 - bootK) * (W - wide.x - wide.w + insetW * 1.3),
        wide.h * 0.44,
        ` rotate(${((1 - bootK) * 10 + 2).toFixed(2)}deg)`
      );
      boot.style.visibility = bootK > 0 ? "visible" : "hidden";

      // ── Le disque orange inonde l'écran ──
      const flood = bzcEaseInOut(bzcSpan(p, B.flood[0], B.flood[1]));
      if (cIn >= 1 && p >= B.flood[0]) {
        const cx = wide.x + cc.x + DISC.x * cc.w;
        const cy = wide.y + cc.y + DISC.y * cc.h;
        const far = Math.max(Math.hypot(cx, cy), Math.hypot(W - cx, cy), Math.hypot(cx, H - cy), Math.hypot(W - cx, H - cy)) + 4;
        const r = bzcLerp(r0, far, flood);
        disc.style.width = r * 2 + "px";
        disc.style.height = r * 2 + "px";
        place(disc, cx - r, cy - r);
        disc.style.visibility = "visible";
      } else disc.style.visibility = "hidden";
      const oi = bzcEaseOut(bzcSpan(p, B.outro[0], B.outro[1]));
      outroEl.style.opacity = String(oi);
      outroEl.style.transform = `translate3d(0,${((1 - oi) * 24).toFixed(1)}px,0)`;
      outroEl.style.visibility = oi > 0 ? "visible" : "hidden";
      outroEl.style.pointerEvents = oi > 0.9 ? "auto" : "none";

      // ── Les légendes se tapent à la machine ──
      capRefs.current.forEach((el, i) => {
        const span = typedRefs.current[i];
        if (!el || !span) return;
        const [a, b] = B.cap[i];
        let t = bzcSpan(p, a, b);
        if (i === 0) t = Math.max(t, bzcSpan(intro, 0.55, 1));
        if (i === 2 || i === 3) t = grow >= 1 ? t : 0;
        const text = comicCaptions[i] || "";
        const n = bzcTyped(text.length, t);
        if (span.dataset.n !== String(n)) {
          span.dataset.n = String(n);
          span.textContent = text.slice(0, n);
        }
        const caret = span.nextElementSibling as HTMLElement | null;
        if (caret) caret.style.display = t > 0 && t < 1 ? "inline-block" : "none";
        el.style.visibility = t > 0 ? "visible" : "hidden";
      });
      if (chRef.current) {
        const ch = p < B.aOut[1] ? "I" : p < B.cIn[0] ? "II" : "III";
        if (chRef.current.dataset.ch !== ch) {
          chRef.current.dataset.ch = ch;
          chRef.current.textContent = `Chapitre ${ch} / III`;
        }
        chRef.current.style.opacity = String(0.7 * (1 - flood));
      }
      if (hintRef.current) hintRef.current.style.opacity = String(0.6 * bzcSpan(intro, 0.8, 1) * (1 - bzcSpan(p, 0.01, 0.05)));

      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    };

    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        start();
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(section);
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [calage]);

  const cap = (i: number) => (
    <p
      key={i}
      ref={(el) => {
        capRefs.current[i] = el;
      }}
      className={s.cap}
      style={{ visibility: "hidden" }}
    >
      <span className="sr-only">{comicCaptions[i]}</span>
      <span className={s.ghost} aria-hidden>
        {comicCaptions[i]}
      </span>
      <span aria-hidden>
        <span
          ref={(el) => {
            typedRefs.current[i] = el;
          }}
        />
        <i className={s.caret} />
      </span>
    </p>
  );

  const imgCls = cn(s.img, FALLBACK && s.ink);

  return (
    <section ref={sectionRef} className={cn(s.section, className)} aria-label="Notre histoire, en trois cases">
      <div ref={stageRef} className={s.stage}>
        <div className={s.grain} />

        {/* Case I : le terrain */}
        <div ref={aRef} className={s.panel} role="img" aria-label={comicLabels.a}>
          <div className={s.frame}>
            <div className={s.cam} data-cam>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={imgCls} data-img src={A_IMG.src} alt="" decoding="async" />
            </div>
            {FALLBACK && <div className={s.halftone} />}
            <h2 className={s.title} data-title aria-label={comicTitle}>
              {Array.from(comicTitle).map((c, i) => (
                <span key={i} className={s.titleCh} data-ch aria-hidden style={{ opacity: 0 }}>
                  {c}
                </span>
              ))}
            </h2>
          </div>
          <div className={s.inset} data-hand style={{ visibility: "hidden" }}>
            <Image src={comicAssets.colis} alt="" fill sizes="230px" className={cn("object-cover", FALLBACK && s.ink)} />
          </div>
          {cap(0)}
          {cap(1)}
        </div>

        {/* Case II : le déclic (commence en médaillon dans la case I) */}
        <div ref={bRef} className={s.panel} role="img" aria-label={comicLabels.b} style={{ visibility: "hidden", zIndex: 8 }}>
          <div className={s.frame} style={{ background: "#f2ede3" }}>
            <div className={s.cam} data-cam>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={imgCls} data-img src={B_IMG.src} alt="" decoding="async" />
            </div>
            {FALLBACK && <div className={s.halftone} />}
          </div>
          {cap(2)}
          {cap(3)}
        </div>

        {/* Case III : le rendez-vous ; le soleil est un calque à part */}
        <div ref={cRef} className={s.panel} role="img" aria-label={comicLabels.c} style={{ visibility: "hidden", zIndex: 9 }}>
          <div className={s.frame}>
            <div className={s.cam} data-cam>
              {!FALLBACK && comicAssets.soleil ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className={s.img} data-sun src={comicAssets.soleil} alt="" decoding="async" />
              ) : null}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={imgCls} data-img src={C_IMG.src} alt="" decoding="async" />
              {FALLBACK || !comicAssets.soleil ? <div className={s.sunCss} data-sun /> : null}
              <div
                className={cn(s.discMark, calage && s.calage)}
                data-discmark
                style={{ display: FALLBACK || calage ? "block" : "none" }}
              />
            </div>
            {FALLBACK && <div className={s.halftone} />}
          </div>
          <div className={s.inset} data-boot style={{ visibility: "hidden" }}>
            <Image src={comicAssets.ballon} alt="" fill sizes="230px" className={cn("object-cover", FALLBACK && s.ink)} />
          </div>
          {cap(4)}
          {cap(5)}
        </div>

        <div ref={discRef} className={s.disc} style={{ visibility: "hidden" }} />
        <div ref={outroRef} className={s.outro} style={{ visibility: "hidden" }}>
          <p>
            <span className={s.outroT} data-outro-t>
              {comicOutro.title}
            </span>
            <span className={s.outroS}>{comicOutro.sub}</span>
          </p>
          <div className={s.outroCtas}>
            <Magnetic>
              <DonateButton className="inline-flex h-14 items-center rounded-full bg-encre px-8 font-bold text-papier transition-colors hover:bg-papier hover:text-encre">
                Faire un don
              </DonateButton>
            </Magnetic>
            <Link
              href="/devenir-benevole"
              className="inline-flex h-14 items-center rounded-full border-2 border-encre px-8 font-semibold transition-colors hover:bg-encre hover:text-papier"
            >
              Devenir bénévole
            </Link>
          </div>
        </div>

        <span ref={chRef} className={s.ch}>
          Chapitre I / III
        </span>
        <span ref={hintRef} className={s.hint} aria-hidden>
          défile pour lire ↓
        </span>
        {calage && (
          <input
            type="range"
            min={0}
            max={1000}
            defaultValue={0}
            aria-label="Calage de la BD"
            className={s.slider}
            onInput={(e) => {
              calageP.current = Number((e.target as HTMLInputElement).value) / 1000;
            }}
          />
        )}
      </div>
    </section>
  );
}

/** Version statique (mouvement réduit) : la planche se lit comme une BD papier. */
function StaticComic({ className }: { className?: string }) {
  const panels = [
    { img: A_IMG, label: comicLabels.a, caps: [0, 1], ratio: "aspect-[3/2]" },
    { img: B_IMG, label: comicLabels.b, caps: [2, 3], ratio: "aspect-[3/4]" },
    { img: C_IMG, label: comicLabels.c, caps: [4, 5], ratio: "aspect-[3/2]" },
  ];
  return (
    <section className={cn(s.staticWrap, "section-padding", className)} aria-label="Notre histoire, en trois cases">
      <div className="container-bz">
        <h2 className="serif-accent text-[clamp(3rem,8vw,6rem)] leading-none">{comicTitle}</h2>
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-3">
          {panels.map((pn) => (
            <figure key={pn.label}>
              <div className={cn(s.staticFrame, pn.ratio)} role="img" aria-label={pn.label}>
                <Image src={pn.img.src} alt="" fill sizes="(max-width:1024px) 100vw, 33vw" className={cn("object-cover", FALLBACK && s.ink)} />
              </div>
              {pn.caps.map((c) => (
                <figcaption key={c} className={s.staticCap}>
                  {comicCaptions[c]}
                </figcaption>
              ))}
            </figure>
          ))}
        </div>
        <div className="mt-12 rounded-[28px] bg-braise p-10 text-center">
          <p className="serif-accent text-[clamp(2.4rem,5vw,4.5rem)] leading-tight">{comicOutro.title}</p>
          <p className="mt-3 text-sm">{comicOutro.sub}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 font-sans">
            <DonateButton className="inline-flex h-14 items-center rounded-full bg-encre px-8 font-bold text-papier">Faire un don</DonateButton>
            <Link href="/devenir-benevole" className="inline-flex h-14 items-center rounded-full border-2 border-encre px-8 font-semibold">
              Devenir bénévole
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BzScrollComic;
