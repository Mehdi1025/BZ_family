"use client";

import { useSyncExternalStore } from "react";

/** Abonnement à une media query, compatible rendu serveur (false côté serveur). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** Même contrat SSR que useMediaQuery — préférer à useReducedMotion (Framer) pour l’hydratation. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
