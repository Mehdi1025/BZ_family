"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const EASE = [0.76, 0, 0.24, 1] as const;

type Tag = "h1" | "h2" | "h3" | "p" | "div";

/**
 * Typographie cinétique sobre : chaque ligne d'un titre monte derrière
 * un masque. À réserver aux titres clés (jamais aux paragraphes longs).
 */
export function LineReveal({
  lines,
  as = "h2",
  className,
  lineClassName,
  delay = 0,
  stagger = 0.09,
  immediate = false,
}: {
  lines: ReactNode[];
  as?: Tag;
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  /** true = anime au montage (hero), false = au scroll */
  immediate?: boolean;
}) {
  const reduced = useReducedMotion();
  const Tag = as;

  return (
    <Tag className={className}>
      {lines.map((line, i) => (
        <span key={i} className={cn("-mb-[0.1em] -mt-[0.16em] block overflow-hidden pb-[0.1em] pt-[0.16em]", lineClassName)}>
          {reduced ? (
            <span className="block">{line}</span>
          ) : (
            <motion.span
              className="block will-change-transform"
              initial={{ y: "110%", rotate: 2 }}
              {...(immediate
                ? { animate: { y: "0%", rotate: 0 } }
                : {
                    whileInView: { y: "0%", rotate: 0 },
                    viewport: { once: true, margin: "0px 0px -10% 0px" },
                  })}
              transition={{ duration: 1.05, delay: delay + i * stagger, ease: EASE }}
            >
              {line}
            </motion.span>
          )}
        </span>
      ))}
    </Tag>
  );
}
