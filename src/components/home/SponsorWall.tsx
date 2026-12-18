import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { LineReveal } from "@/components/motion/LineReveal";
import type { PartnerItem, PartnerKind } from "@/lib/content/types";
import { cn } from "@/lib/utils";

const TIER: Record<PartnerKind, string> = {
  INSTITUTIONAL: "Institutionnel",
  CORPORATE: "Mécène",
  COMMUNITY: "Associatif",
  MEDIA: "Média",
};

/** Mur des soutiens en bento : logos monochromes + badge de palier. */
export function SponsorWall({ partners, showIntro = true }: { partners: PartnerItem[]; showIntro?: boolean }) {
  // Complète la grille de 4 colonnes (la 1re carte occupe 2×2)
  const slots = (4 - ((3 + partners.length) % 4)) % 4 || (partners.length < 3 ? 4 : 0);
  return (
    <section className="section-padding" id="soutiens">
      <div className="container-bz">
        {showIntro && (
          <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="kicker">Ils nous soutiennent</p>
              <LineReveal
                className="display mt-6 text-display-md"
                lines={["Le mur", <span key="w" className="serif-accent text-signal-deep">des soutiens.</span>]}
              />
            </div>
            <Link href="/partenaires#mecenat" data-cursor="Dossier" className="link-underline inline-flex items-center gap-2 font-semibold">
              Devenir mécène <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        <div className="grid auto-rows-[minmax(180px,auto)] grid-cols-2 gap-3 lg:grid-cols-4">
          {partners.map((p, i) => {
            const big = i === 0;
            const Wrapper = p.websiteUrl ? "a" : "div";
            return (
              <Wrapper
                key={p.id}
                {...(p.websiteUrl ? { href: p.websiteUrl, target: "_blank", rel: "noopener noreferrer" } : {})}
                className={cn(
                  "group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-encre/10 bg-card p-6 transition-colors duration-500 hover:bg-encre hover:text-papier",
                  big && "col-span-2 row-span-2 p-8"
                )}
              >
                <span className="self-start rounded-full border border-current/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] opacity-70">
                  {TIER[p.type]}
                </span>
                {p.logoUrl ? (
                  <div className="relative my-6 h-20 w-full">
                    <Image src={p.logoUrl} alt={p.name} fill sizes="300px" className="object-contain object-left grayscale transition group-hover:invert" />
                  </div>
                ) : (
                  <p className={cn("display my-6 leading-[0.9]", big ? "text-[clamp(3rem,6vw,6rem)]" : "text-4xl")}>{p.name}</p>
                )}
                {p.description && (
                  <p className={cn("text-sm opacity-60", !big && "line-clamp-2")}>{p.description}</p>
                )}
              </Wrapper>
            );
          })}
          {Array.from({ length: slots }).map((_, i) => (
            <Link
              key={`slot-${i}`}
              href="/partenaires#mecenat"
              data-cursor="Dossier"
              className="group flex min-h-[180px] flex-col items-start justify-between rounded-[22px] border border-dashed border-encre/25 p-6 text-encre/50 transition-colors hover:border-encre hover:text-encre"
            >
              <Plus className="h-6 w-6 transition-transform duration-500 group-hover:rotate-90" />
              <span className="text-sm font-semibold">Votre entreprise ici</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
