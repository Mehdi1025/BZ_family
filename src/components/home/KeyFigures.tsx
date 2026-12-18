import { Counter } from "@/components/motion/Counter";
import { keyFigures } from "@/lib/content/impact";

export function KeyFigures() {
  return (
    <section className="border-y border-encre/10">
      <div className="container-bz grid grid-cols-2 lg:grid-cols-4">
        {keyFigures.map((f, i) => (
          <div
            key={f.label}
            className={`py-10 sm:py-14 ${i % 2 ? "pl-5 sm:pl-8" : "pr-5 sm:pr-8"} ${i > 0 ? "lg:border-l lg:border-encre/10 lg:pl-8" : ""} ${i % 2 ? "border-l border-encre/10" : ""} ${i > 1 ? "border-t border-encre/10 lg:border-t-0" : ""}`}
          >
            <p className="display text-[clamp(3.5rem,7vw,6.5rem)] leading-none">
              <Counter value={f.value} suffix={f.suffix} />
            </p>
            <p className="mt-3 max-w-[16rem] text-sm leading-snug text-encre/60 sm:text-base">{f.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
