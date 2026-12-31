"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { IMG } from "@/lib/content/fallback";
import { usePrefersReducedMotion } from "@/lib/hooks/useMediaQuery";

/**
 * 2e temps du hero : la photo s'ouvre au scroll, virée en duotone bleu,
 * le mot « avec » se souligne d'un trait orange et un tampon tourne.
 */
export function HeroReveal() {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const clip = useTransform(scrollYProgress, [0, 0.45], ["inset(14% 9% 14% 9% round 28px)", "inset(0% 0% 0% 0% round 0px)"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.18, 1]);
  const captionY = useTransform(scrollYProgress, [0, 1], ["30%", "-30%"]);
  const tint = useTransform(scrollYProgress, [0.15, 0.5], [0.92, 0.62]);
  const underline = useTransform(scrollYProgress, [0.32, 0.52], [0, 1]);
  const spin = useTransform(scrollYProgress, [0, 1], [-40, 140]);

  return (
    <div ref={ref} className="relative h-[78svh] min-h-[440px] lg:h-[100svh]">
      <motion.div className="absolute inset-0 overflow-hidden bg-bleu-nuit" style={reduced ? undefined : { clipPath: clip }}>
        <motion.div className="absolute inset-0" style={reduced ? undefined : { scale }}>
          <Image
            src={IMG.hero}
            alt="Le public de la Liga del Pueblo dans les tribunes, à Bourtzwiller"
            fill
            sizes="100vw"
            className="object-cover grayscale contrast-125"
          />
        </motion.div>
        {/* duotone bleu : la teinte se relâche à mesure que la photo s'ouvre */}
        <motion.div
          aria-hidden
          className="absolute inset-0 bg-signal mix-blend-color"
          style={reduced ? { opacity: 0.7 } : { opacity: tint }}
        />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(rgb(13_12_10/0.28)_1px,transparent_1.4px)] bg-[length:5px_5px] opacity-40 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-bleu-nuit via-bleu-nuit/20 to-bleu-nuit/40" />

        <div className="container-bz absolute inset-x-0 top-8 flex items-start justify-between text-papier lg:top-12">
          <p className="kicker rounded-full bg-bleu-nuit/70 px-4 py-2 text-papier backdrop-blur-sm before:bg-braise">Notre manière de faire</p>
          <motion.div
            aria-hidden
            style={reduced ? undefined : { rotate: spin }}
            className="relative hidden h-28 w-28 sm:block lg:h-36 lg:w-36"
          >
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <defs>
                <path id="hr-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
              </defs>
              <circle cx="50" cy="50" r="49" fill="#ff4f1a" />
              <text fontSize="8.6" fontWeight="700" fill="#0d0c0a">
                <textPath href="#hr-circle" textLength="234" lengthAdjust="spacing">
                  FAIT AVEC LE QUARTIER • BOURTZWILLER •
                </textPath>
              </text>
              <path d="M50 36c1.2 8.2 3.6 10.6 14 14-10.4 3.4-12.8 5.8-14 14-1.2-8.2-3.6-10.6-14-14 10.4-3.4 12.8-5.8 14-14Z" fill="#0d0c0a" />
            </svg>
          </motion.div>
        </div>

        <motion.div
          style={reduced ? undefined : { y: captionY }}
          className="container-bz absolute inset-x-0 bottom-10 flex items-end justify-between gap-6 text-papier lg:bottom-16"
        >
          <p className="display max-w-3xl text-[clamp(2.2rem,5.5vw,5.5rem)]">
            On ne fait pas <span className="serif-accent text-bleu-ciel/80">pour</span> le quartier.
            <br />
            On fait{" "}
            <span className="relative inline-block">
              <span className="serif-accent text-white">avec</span>
              <svg
                aria-hidden
                viewBox="0 0 200 24"
                preserveAspectRatio="none"
                className="absolute -bottom-[0.12em] left-[-4%] h-[0.28em] w-[108%] overflow-visible"
              >
                <motion.path
                  d="M3 15 C 45 4, 98 5, 140 11 S 190 18, 197 8"
                  fill="none"
                  stroke="#ff4f1a"
                  strokeWidth="7"
                  strokeLinecap="round"
                  style={reduced ? undefined : { pathLength: underline }}
                />
              </svg>
            </span>
            .
          </p>
          <ArrowDownRight className="hidden h-14 w-14 shrink-0 text-signal-light lg:block" strokeWidth={1.2} />
        </motion.div>
      </motion.div>
    </div>
  );
}
