import Image from "next/image";
import type { ReactNode } from "react";
import { LineReveal } from "@/components/motion/LineReveal";
import { cn } from "@/lib/utils";

/** En-tête de page intérieure : kicker, titre cinétique, intro, image optionnelle. */
export function PageHero({
  kicker,
  title,
  accent,
  intro,
  image,
  imageAlt = "",
  children,
  dark = false,
}: {
  kicker: string;
  title: string;
  accent?: string;
  intro?: ReactNode;
  image?: string;
  imageAlt?: string;
  children?: ReactNode;
  dark?: boolean;
}) {
  return (
    <section className={cn("relative", dark && "bg-encre text-papier")}>
      <div className="container-bz pb-14 pt-32 lg:pb-20 lg:pt-44">
        <p className={cn("kicker", dark && "text-papier/70")}>{kicker}</p>
        <LineReveal
          as="h1"
          immediate
          delay={0.1}
          className="display mt-7 text-display-lg"
          lines={[title, ...(accent ? [<span key="acc" className={cn("serif-accent", dark ? "text-signal" : "text-signal-deep")}>{accent}</span>] : [])]}
        />
        {(intro || children) && (
          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
            {intro && (
              <div className={cn("text-pretty text-lg leading-relaxed sm:text-xl lg:col-span-6", dark ? "text-papier/70" : "text-encre/70")}>
                {intro}
              </div>
            )}
            {children && <div className="lg:col-span-5 lg:col-start-8">{children}</div>}
          </div>
        )}
      </div>
      {image && (
        <div className="container-bz pb-6">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[28px] lg:aspect-[21/9]">
            <Image src={image} alt={imageAlt} fill preload sizes="100vw" className="photo object-cover" />
          </div>
        </div>
      )}
    </section>
  );
}
