import Link from "next/link";
import { Marquee } from "@/components/motion/Marquee";
import { proofTimeline } from "@/lib/content/impact";

/** Ticker éditorial des preuves datées (pause au survol, cliquable). */
export function ProofTicker() {
  const items = proofTimeline.map((p) => (
    <Link
      key={p.title}
      href={p.reportUrl ?? "/a-propos#preuves"}
      className="inline-flex items-baseline gap-3 transition-colors hover:text-signal"
    >
      <span className="text-sm font-semibold uppercase tracking-[0.2em] text-papier/50">{p.date}</span>
      <span>{p.title}</span>
      {p.metric && <span className="serif-accent text-papier/70">— {p.metric}</span>}
    </Link>
  ));
  return (
    <div className="border-y border-papier/10 bg-encre py-5 text-papier">
      <Marquee items={items} speed={55} className="display text-3xl sm:text-4xl" />
    </div>
  );
}
