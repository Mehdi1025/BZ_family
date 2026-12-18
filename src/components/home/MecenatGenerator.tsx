"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Download, Mail } from "lucide-react";
import { BrandMark } from "@/components/shared/Brand";
import { Magnetic } from "@/components/motion/Magnetic";
import { PlaceholderNote } from "@/components/shared/PlaceholderNote";
import { companyTypes, fiscal, impactTiers, mecenatTiers } from "@/lib/content/impact";
import type { ActionItem } from "@/lib/content/types";
import { siteConfig } from "@/lib/site";
import { cn, formatEuros } from "@/lib/utils";

const STEPS = [500, 1000, 2500, 5000, 10000, 20000, 50000];

/** Générateur de dossier mécénat : 2 choix → aperçu personnalisé → PDF. */
export function MecenatGenerator({ actions }: { actions: ActionItem[] }) {
  const [company, setCompany] = useState<string>(companyTypes[1].id);
  const [step, setStep] = useState(2);
  const [focus, setFocus] = useState<string>("toutes");
  const [org, setOrg] = useState("");
  const budget = STEPS[step];

  const tier = [...mecenatTiers].reverse().find((t) => budget >= t.min) ?? mecenatTiers[0];
  const cost = budget * (1 - fiscal.corporateRate);
  const equivalents = useMemo(
    () =>
      impactTiers
        .filter((t) => t.amount <= budget)
        .slice(-3)
        .map((t) => ({ ...t, count: Math.floor(budget / t.amount) })),
    [budget]
  );
  const focusLabel = focus === "toutes" ? "Toutes nos actions" : actions.find((a) => a.slug === focus)?.title;
  const companyLabel = companyTypes.find((c) => c.id === company)?.label;
  const [today, setToday] = useState("");
  useEffect(() => {
    // Date calculée côté navigateur (la page est mise en cache côté serveur)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date()));
  }, []);

  function print() {
    document.body.classList.add("printing-dossier");
    const done = () => {
      document.body.classList.remove("printing-dossier");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
  }

  return (
    <section id="mecenat" className="section-padding">
      <div className="container-bz">
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="kicker">Dossier mécénat</p>
              <PlaceholderNote />
            </div>
            <h2 className="display mt-6 text-display-md">
              Votre dossier,
              <br />
              <span className="serif-accent text-signal-deep">en deux clics.</span>
            </h2>
          </div>
          <p className="max-w-md text-lg text-encre/65">
            Choisissez votre profil et votre budget : on calcule l&apos;impact, le coût réel après réduction et les
            contreparties. Puis téléchargez-le en PDF.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Réglages */}
          <div className="no-print space-y-8 lg:col-span-5">
            <fieldset>
              <legend className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-encre/55">1. Vous êtes</legend>
              <div className="grid grid-cols-2 gap-2">
                {companyTypes.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={company === c.id}
                    onClick={() => setCompany(c.id)}
                    className={cn(
                      "min-h-14 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-colors",
                      company === c.id ? "border-encre bg-encre text-papier" : "border-encre/15 hover:border-encre"
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-encre/55">2. Budget envisagé</legend>
              <p className="display text-6xl tabular-nums">{formatEuros(budget)}</p>
              <input
                type="range"
                min={0}
                max={STEPS.length - 1}
                value={step}
                onChange={(e) => setStep(Number(e.target.value))}
                aria-label="Budget envisagé"
                aria-valuetext={formatEuros(budget)}
                className="mt-4 w-full accent-signal"
              />
              <div className="mt-1 flex justify-between text-xs text-encre/50">
                <span>{formatEuros(STEPS[0])}</span>
                <span>{formatEuros(STEPS[STEPS.length - 1])}</span>
              </div>
            </fieldset>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold uppercase tracking-[0.18em] text-encre/55">Action ciblée</span>
                <select
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                  className="h-12 w-full rounded-xl border border-encre/15 bg-card px-3"
                >
                  <option value="toutes">Toutes nos actions</option>
                  {actions.map((a) => (
                    <option key={a.slug} value={a.slug}>
                      {a.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold uppercase tracking-[0.18em] text-encre/55">Entreprise (optionnel)</span>
                <input
                  value={org}
                  onChange={(e) => setOrg(e.target.value.slice(0, 60))}
                  placeholder="Nom de votre structure"
                  className="h-12 w-full rounded-xl border border-encre/15 bg-card px-3"
                />
              </label>
            </div>
          </div>

          {/* Aperçu du dossier (imprimable) */}
          <div className="lg:col-span-7">
            <article id="dossier-print" className="overflow-hidden rounded-[28px] border border-encre/10 bg-card shadow-card">
              <header className="flex items-start justify-between gap-6 bg-encre p-8 text-papier">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-papier/55">Proposition de mécénat{today ? ` · ${today}` : ""}</p>
                  <p className="display mt-3 text-5xl">{org || companyLabel}</p>
                  <p className="mt-1 text-papier/65">× BZ Family — {focusLabel}</p>
                </div>
                <BrandMark className="h-16 w-auto shrink-0 text-signal" />
              </header>

              <div className="grid gap-px bg-encre/10 sm:grid-cols-3">
                <Stat label="Votre don" value={formatEuros(budget)} />
                <Stat label={`Réduction d'impôt (${Math.round(fiscal.corporateRate * 100)} %)`} value={`− ${formatEuros(budget - cost)}`} />
                <Stat label="Coût réel" value={formatEuros(cost)} highlight />
              </div>

              <div className="grid gap-8 p-8 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-encre/50">Votre impact concret</h3>
                  <ul className="mt-4 space-y-3">
                    {equivalents.map((e) => (
                      <li key={e.title} className="flex gap-3">
                        <span className="display w-14 shrink-0 text-3xl text-signal-deep">×{e.count}</span>
                        <span className="text-sm">
                          <strong>{e.title}</strong> <span className="text-encre/60">{e.detail}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-encre/50">
                    Palier « {tier.name} » · contreparties
                  </h3>
                  <AnimatePresence mode="wait">
                    <motion.ul key={tier.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 space-y-2">
                      {tier.perks.map((p) => (
                        <li key={p} className="flex gap-2 text-sm">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-signal-deep" /> {p}
                        </li>
                      ))}
                    </motion.ul>
                  </AnimatePresence>
                </div>
              </div>

              <footer className="border-t border-encre/10 p-8 text-xs leading-relaxed text-encre/55">
                Réduction d&apos;impôt de 60 % du montant du don (art. 238 bis du CGI), dans la limite de 20 000 € ou de 0,5 %
                du chiffre d&apos;affaires HT si ce montant est plus élevé, sous réserve de la délivrance d&apos;un reçu fiscal.
                Équivalences indicatives. Contact : {siteConfig.email} · {siteConfig.address}.
              </footer>
            </article>

            <div className="no-print mt-5 flex flex-wrap gap-3">
              <Magnetic>
                <button
                  type="button"
                  onClick={print}
                  data-cursor="PDF"
                  className="inline-flex h-14 items-center gap-2 rounded-full bg-encre px-7 font-bold text-papier transition-colors hover:bg-signal hover:text-encre"
                >
                  <Download className="h-5 w-5" /> Télécharger le PDF
                </button>
              </Magnetic>
              <Link
                href={`/contact?sujet=${encodeURIComponent(`Mécénat — ${org || companyLabel} — ${formatEuros(budget)}`)}`}
                data-cursor="Dossier"
                className="inline-flex h-14 items-center gap-2 rounded-full border border-encre/20 px-7 font-semibold transition-colors hover:bg-encre hover:text-papier"
              >
                <Mail className="h-5 w-5" /> Prendre rendez-vous
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={cn("p-6", highlight ? "bg-signal" : "bg-card")}>
      <p className="text-xs uppercase tracking-[0.16em] text-encre/55">{label}</p>
      <p className="display mt-2 text-4xl tabular-nums">{value}</p>
    </div>
  );
}
