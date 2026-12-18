import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Bandeau défilant infini en CSS pur (pause au survol). */
export function Marquee({
  items,
  className,
  speed = 38,
  separator = "✦",
  reverse = false,
}: {
  items: ReactNode[];
  className?: string;
  speed?: number;
  separator?: ReactNode;
  reverse?: boolean;
}) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          <span className="px-[0.4em]">{item}</span>
          <span className="px-[0.4em] text-signal">{separator}</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={cn("group flex overflow-hidden whitespace-nowrap", className)}>
      <div
        className="flex w-max animate-marquee group-hover:[animation-play-state:paused]"
        style={
          {
            "--marquee-duration": `${speed}s`,
            animationDirection: reverse ? "reverse" : "normal",
          } as React.CSSProperties
        }
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
