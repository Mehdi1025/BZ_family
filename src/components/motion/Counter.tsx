"use client";

import { animate, useInView } from "framer-motion";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/useMediaQuery";

const fmt = new Intl.NumberFormat("fr-FR");

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function Counter({
  value,
  suffix = "",
  duration = 2,
  className,
}: {
  value: number;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduced = usePrefersReducedMotion();
  const isClient = useIsClient();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isClient || !inView || reduced) return;
    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [isClient, inView, reduced, value, duration]);

  const shown = !isClient ? 0 : reduced ? value : display;

  return (
    <span ref={ref} className={className} suppressHydrationWarning>
      {fmt.format(shown)}
      {suffix}
    </span>
  );
}