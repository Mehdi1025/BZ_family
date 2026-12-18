"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

const TEXT =
  "BZ Family, ce sont des habitants de Bourtzwiller qui ont décidé de ne plus attendre. On aide les enfants à réussir, on accompagne les jeunes, on apprend le français entre mamans, on remplit des colis et on fait vibrer le quartier avec le sport.";

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block pr-[0.25em]">
      {word}
    </motion.span>
  );
}

export function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = TEXT.split(" ");

  return (
    <section className="section-padding">
      <div className="container-bz grid gap-10 lg:grid-cols-12">
        <p className="kicker lg:col-span-2 lg:pt-4">Manifeste</p>
        <p
          ref={ref}
          className="text-balance text-[clamp(1.9rem,4.2vw,4.1rem)] font-medium leading-[1.08] tracking-[-0.025em] lg:col-span-10"
        >
          {reduced
            ? TEXT
            : words.map((w, i) => (
                <Word
                  key={i}
                  word={w}
                  progress={scrollYProgress}
                  range={[i / words.length, (i + 1) / words.length]}
                />
              ))}
        </p>
      </div>
    </section>
  );
}
