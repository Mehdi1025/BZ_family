"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { useState } from "react";
import { Heart } from "lucide-react";
import { useDonate } from "@/components/experience/DonationDrawer";

/**
 * Bouton de don « liquide » : se remplit avec la progression de lecture,
 * ouvre le tiroir au clic. Discret, n'apparaît qu'après le hero et
 * disparaît en bas de page (le footer a son propre CTA).
 */
export function FloatingDonate() {
  const { open } = useDonate();
  const { scrollYProgress } = useScroll();
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const height = useTransform(fill, [0, 1], ["8%", "100%"]);
  const [visible, setVisible] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (p) => setVisible(p > 0.06 && p < 0.9));

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={() => open()}
          data-cursor="Donner"
          aria-label="Faire un don"
          initial={{ opacity: 0, y: 30, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.8 }}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}
          className="group fixed bottom-5 right-5 z-40 h-[72px] w-[72px] overflow-hidden rounded-full border border-encre/15 bg-papier shadow-lift sm:bottom-8 sm:right-8 sm:h-20 sm:w-20"
        >
          <motion.span
            aria-hidden
            className="absolute inset-x-0 bottom-0 bg-signal"
            style={{ height, borderRadius: "45% 45% 0 0 / 12% 12% 0 0" }}
          />
          <span className="relative flex h-full flex-col items-center justify-center gap-0.5 text-encre">
            <Heart className="h-5 w-5 transition-transform group-hover:scale-125" fill="currentColor" />
            <span className="text-[10px] font-bold uppercase tracking-[0.15em]">Don</span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
