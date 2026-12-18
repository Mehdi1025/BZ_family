"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { getLenis } from "@/components/experience/SmoothScroll";
import type { GalleryItem } from "@/lib/content/types";
import { cn } from "@/lib/utils";

export function GalleryClient({ items }: { items: GalleryItem[] }) {
  const filters = useMemo(() => ["Tout", ...Array.from(new Set(items.map((i) => i.category)))], [items]);
  const [filter, setFilter] = useState("Tout");
  const [index, setIndex] = useState<number | null>(null);
  const visible = useMemo(() => (filter === "Tout" ? items : items.filter((i) => i.category === filter)), [filter, items]);
  const current = index !== null ? visible[index] : null;

  const step = useCallback(
    (d: number) => setIndex((i) => (i === null ? i : (i + d + visible.length) % visible.length)),
    [visible.length]
  );

  useEffect(() => {
    if (index === null) return;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
    };
  }, [index, step]);

  return (
    <section className="container-bz pb-28">
      <div className="mb-10 flex flex-wrap gap-2" role="tablist" aria-label="Filtrer la galerie">
        {filters.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => {
              setFilter(f);
              setIndex(null);
            }}
            className={cn(
              "h-11 rounded-full border px-5 text-sm font-semibold transition-colors",
              filter === f ? "border-encre bg-encre text-papier" : "border-encre/15 hover:border-encre"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <motion.ul layout className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        <AnimatePresence mode="popLayout">
          {visible.map((item, i) => (
            <motion.li
              layout
              key={item.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4 }}
              className="mb-4 break-inside-avoid"
            >
              <button
                type="button"
                onClick={() => setIndex(i)}
                data-cursor="Voir"
                className="group relative block w-full overflow-hidden rounded-[20px] text-left"
                aria-label={`Agrandir : ${item.title}`}
              >
                <Image
                  src={item.src}
                  alt={item.title}
                  width={900}
                  height={i % 3 === 1 ? 1100 : 700}
                  sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
                  className={cn("photo w-full object-cover group-hover:scale-105", i % 3 === 1 ? "aspect-[4/5]" : "aspect-[4/3]")}
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-encre/80 to-transparent p-5 pt-14 text-papier opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="block text-xs uppercase tracking-[0.18em] text-papier/60">{item.category}</span>
                  <span className="display text-2xl">{item.title}</span>
                </span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <AnimatePresence>
        {current && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
            className="fixed inset-0 z-[85] flex flex-col bg-encre/95 text-papier backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIndex(null)}
          >
            <div className="flex items-center justify-between p-5">
              <p className="text-sm text-papier/60">
                {(index ?? 0) + 1} / {visible.length} · {current.category}
              </p>
              <button className="flex h-12 w-12 items-center justify-center rounded-full border border-papier/20" aria-label="Fermer" onClick={() => setIndex(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative flex-1" onClick={(e) => e.stopPropagation()}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  className="absolute inset-4 sm:inset-10"
                >
                  <Image src={current.src} alt={current.title} fill sizes="100vw" className="object-contain" />
                </motion.div>
              </AnimatePresence>
              {visible.length > 1 && (
                <>
                  <button onClick={() => step(-1)} aria-label="Photo précédente" className="absolute left-3 top-1/2 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-papier text-encre">
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button onClick={() => step(1)} aria-label="Photo suivante" className="absolute right-3 top-1/2 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-papier text-encre">
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>
            <p className="display p-5 text-center text-3xl">{current.title}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
