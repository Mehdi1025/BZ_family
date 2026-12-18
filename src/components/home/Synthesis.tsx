import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { PlaceholderNote } from "@/components/shared/PlaceholderNote";
import { fiscal, fundsBreakdown, keyFigures, microProjects } from "@/lib/content/impact";
import type { ActionItem, EventItem, PartnerItem } from "@/lib/content/types";
import { siteConfig } from "@/lib/site";
import { formatDate, formatEuros } from "@/lib/utils";

/** Vue « Synthèse » : l'essentiel en un écran pour les décideurs. */
export function Synthesis({
  actions,
  events,
  partners,
}: {
  actions: ActionItem[];
  events: EventItem[];
  partners: PartnerItem[];
}) {
  return (
    <div className="container-bz pb-32 pt-28 lg:pt-36">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-encre pb-6">
        <h1 className="display text-[clamp(3rem,7vw,6rem)]">BZ Family — en bref</h1>
        <PlaceholderNote />
      </div>

      <div className="grid gap-px overflow-hidden border-b border-encre/15 bg-encre/15 sm:grid-cols-2 lg:grid-cols-4">
        {keyFigures.map((f) => (
          <div key={f.label} className="bg-papier py-8 pr-6">
            <p className="display text-6xl">
              {f.value.toLocaleString("fr-FR")}
              {f.suffix}
            </p>
            <p className="mt-1 text-sm text-encre/60">{f.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-12 py-12 lg:grid-cols-3">
        <Block title="Qui">
          <p>
            {siteConfig.legal.form} de {siteConfig.neighborhood} ({siteConfig.city}).{" "}
            {siteConfig.legal.rna ? `RNA ${siteConfig.legal.rna}.` : ""}
          </p>
          <ul className="mt-3 space-y-1">
            {actions.map((a) => (
              <li key={a.slug}>— {a.title}</li>
            ))}
          </ul>
        </Block>
        <Block title="Où va l'argent (pour 100 €)">
          <ul className="space-y-2">
            {fundsBreakdown.map((b) => (
              <li key={b.id} className="flex justify-between border-b border-encre/10 pb-2">
                <span>{b.label}</span>
                <strong>{b.share} %</strong>
              </li>
            ))}
          </ul>
        </Block>
        <Block title="Prochaines échéances">
          <ul className="space-y-2">
            {events.slice(0, 4).map((e) => (
              <li key={e.id}>
                <strong>{formatDate(e.date)}</strong> — {e.title}
              </li>
            ))}
          </ul>
        </Block>
        <Block title="Projets à financer">
          <ul className="space-y-2">
            {microProjects.map((p) => (
              <li key={p.id} className="flex justify-between gap-4">
                <span>{p.title}</span>
                <strong className="whitespace-nowrap">reste {formatEuros(Math.max(0, p.goal - p.raised))}</strong>
              </li>
            ))}
          </ul>
        </Block>
        <Block title="Avantage fiscal">
          <p>
            Particuliers : {Math.round(fiscal.individualRate * 100)} % du don déductible. Entreprises :{" "}
            {Math.round(fiscal.corporateRate * 100)} % (mécénat, art. 238 bis CGI).{" "}
            {siteConfig.legal.taxReceipts ? "Reçu fiscal délivré." : "Sous réserve de reçu fiscal."}
          </p>
        </Block>
        <Block title="Partenaires">
          <p>{partners.map((p) => p.name).join(" · ")}</p>
        </Block>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-encre pt-8">
        <DonateButton className="inline-flex h-14 items-center rounded-full bg-signal px-7 font-bold text-encre hover:bg-encre hover:text-papier">
          Faire un don
        </DonateButton>
        <Link href="/partenaires#mecenat" className="inline-flex h-14 items-center gap-2 rounded-full bg-encre px-7 font-bold text-papier">
          Dossier mécénat <ArrowUpRight className="h-4 w-4" />
        </Link>
        <a
          href={`mailto:${siteConfig.email}?subject=Partenariat%20BZ%20Family`}
          className="inline-flex h-14 items-center gap-2 rounded-full border border-encre/20 px-7 font-semibold"
        >
          <Mail className="h-4 w-4" /> {siteConfig.email}
        </a>
        <Link href="/mentions-legales" className="inline-flex h-14 items-center px-4 text-sm underline underline-offset-4">
          Mentions légales
        </Link>
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-encre/50">{title}</h2>
      <div className="text-[15px] leading-relaxed">{children}</div>
    </div>
  );
}
