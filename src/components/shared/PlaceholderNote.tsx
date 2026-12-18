import { IMPACT_IS_PLACEHOLDER } from "@/lib/content/impact";
import { cn } from "@/lib/utils";

/** Mention visible tant que les chiffres d'impact sont des exemples. */
export function PlaceholderNote({ className, dark = false }: { className?: string; dark?: boolean }) {
  if (!IMPACT_IS_PLACEHOLDER) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-dashed px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]",
        dark ? "border-papier/30 text-papier/60" : "border-encre/30 text-encre/55",
        className
      )}
      title="Chiffres d'exemple à remplacer dans src/lib/content/impact.ts"
    >
      Données d&apos;exemple
    </span>
  );
}
