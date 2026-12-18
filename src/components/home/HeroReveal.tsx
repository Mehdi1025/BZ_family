"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { IMG } from "@/lib/content/fallback";

/** Grande image dont le masque s'ouvre au scroll (2e temps du hero). */
export function HeroReveal() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const clip = useTransform(scrollYProgress, [0, 0.45], ["inset(14% 9% 14% 9% round 28px)", "inset(0% 0% 0% 0% round 0px)"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.18, 1]);
  const captionY = useTransform(scrollYProgress, [0, 1], ["30%", "-30%"]);

  return (
    <div ref={ref} className="relative h-[78svh] min-h-[420px] lg:h-[100svh]">
      <motion.div className="absolute inset-0 overflow-hidden bg-encre" style={reduced ? undefined : { clipPath: clip }}>
        <motion.div className="absolute inset-0" style={reduced ? undefined : { scale }}>
          <Image
            src={IMG.hero}
            alt="Des habitants de Bourtzwiller réunis, épaule contre épaule"
            fill
            sizes="100vw"
            className="object-cover opacity-90"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-encre/80 via-encre/10 to-transparent" />
        <motion.div
          style={reduced ? undefined : { y: captionY }}
          className="container-bz absolute inset-x-0 bottom-10 flex items-end justify-between gap-6 text-papier lg:bottom-16"
        >
          <p className="display max-w-3xl text-[clamp(2.2rem,5.5vw,5.5rem)]">
            On ne fait pas <span className="serif-accent">pour</span> le quartier.
            <br />
            On fait <span className="serif-accent text-signal">avec</span>.
          </p>
          <ArrowDownRight className="hidden h-14 w-14 shrink-0 lg:block" strokeWidth={1.2} />
        </motion.div>
      </motion.div>
    </div>
  );
}
