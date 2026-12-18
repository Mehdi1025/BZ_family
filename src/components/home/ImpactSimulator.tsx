"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DonateButton, type Frequency } from "@/components/experience/DonationDrawer";
import { LineReveal } from "@/components/motion/LineReveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { PlaceholderNote } from "@/components/shared/PlaceholderNote";
import { costAfterTax, fiscal, tierFor } from "@/lib/content/impact";
import { siteConfig } from "@/lib/site";
import { cn, formatEuros } from "@/lib/utils";

type Donor = "particulier" | "entreprise";

const RANGE: Record<Frequency, [number, number, number]> = {
  once: [10, 1000, 5],
  monthly: [5, 150, 5],
};

/** Simulateur : montant → coût réel après réduction d'impôt + équivalent concret. */
export function ImpactSimulator() {
  const [donor, setDonor] = useState<Donor>("particulier");
  const [freq, setFreq] = useState<Frequency>("once");
  const [amount, setAmount] = useState(100);
  const [min, max, step] = RANGE[freq];

  const yearly = freq === "monthly" ? amount * 12 : amount;
  const tax =
    donor === "entreprise"
      ? { reduction: yearly * fiscal.corporateRate, cost: yearly * (1 - fiscal.corporateRate), rate: fiscal.corporateRate }
      : costAfterTax(yearly);
  const tier = tierFor(yearly);
  const pct = ((amount - min) / (max - min)) * 100;

  return (
    <section className="section-padding" id="simulateur">
      <div className="container-bz">
        <div className="overflow-hidden rounded-[32px] bg-papier-deep">
          <div className="grid lg:grid-cols-12">
            <div className="p-7 sm:p-10 lg:col-span-7 lg:p-14">
              <div className="flex flex-wrap items-center gap-3">
                <p className="kicker">Simulateur d&apos;impact</p>
                <PlaceholderNote />
              </div>
              <LineReveal
                className="display mt-6 text-[clamp(2.6rem,5.5vw,5.5rem)]"
                lines={["Combien ça coûte", <span key="s" className="serif-accent text-signal-deep">vraiment ?</span>]}
              />

              <div className="mt-10 flex flex-wrap gap-3">
                <Toggle
                  value={donor}
                  onChange={(v) => setDonor(v as Donor)}
                  options={[
                    ["particulier", "Particulier"],
                    ["entreprise", "Entreprise"],
                  ]}
                />
                <Toggle
                  value={freq}
                  onChange={(v) => {
                    setFreq(v as Frequency);
                    setAmount(v === "monthly" ? 20 : 100);
                  }}
                  options={[
                    ["once", "Une fois"],
                    ["monthly", "Mensuel"],
                  ]}
                />
              </div>

              <div className="mt-12">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="sim-amount" className="text-sm font-semibold uppercase tracking-[0.18em] text-encre/60">
                    Ton don {freq === "monthly" ? "par mois" : ""}
                  </label>
                  <span className="display text-6xl tabular-nums sm:text-7xl">{formatEuros(amount)}</span>
                </div>
                <input
                  id="sim-amount"
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="mt-6 h-2 w-full cursor-pointer appearance-none rounded-full bg-encre/15 accent-signal [&::-moz-range-thumb]:h-7 [&::-moz-range-thumb]:w-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-papier [&::-moz-range-thumb]:bg-encre [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:w-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-papier [&::-webkit-slider-thumb]:bg-encre"
                  style={{ background: `linear-gradient(90deg, var(--color-signal) ${pct}%, rgb(13 12 10 / 0.15) ${pct}%)` }}
                />
                <div className="mt-2 flex justify-between text-xs text-encre/50">
                  <span>{formatEuros(min)}</span>
                  <span>{formatEuros(max)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-8 bg-encre p-7 text-papier sm:p-10 lg:col-span-5 lg:p-14">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-papier/50">
                  Coût réel {freq === "monthly" ? "sur un an" : ""} après réduction ({Math.round(tax.rate * 100)} %)
                </p>
                <p className="display mt-3 text-[clamp(4rem,9vw,8rem)] leading-none text-signal tabular-nums">
                  {formatEuros(tax.cost, tax.cost % 1 ? 2 : 0)}
                </p>
                <p className="mt-2 text-papier/60">
                  au lieu de {formatEuros(yearly)} · {formatEuros(tax.reduction, tax.reduction % 1 ? 2 : 0)} déduits
                </p>
              </div>

              <div className="border-t border-papier/10 pt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-papier/50">Concrètement</p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={tier.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-2 text-2xl font-semibold leading-snug"
                  >
                    {tier.title} <span className="font-normal text-papier/60">{tier.detail}</span>
                  </motion.p>
                </AnimatePresence>
              </div>

              <div>
                <Magnetic>
                  <DonateButton
                    amount={amount}
                    frequency={freq}
                    className="inline-flex h-14 items-center rounded-full bg-signal px-7 font-bold text-white transition-colors hover:bg-papier hover:text-encre"
                  >
                    Donner {formatEuros(amount)}
                    {freq === "monthly" ? " / mois" : ""}
                  </DonateButton>
                </Magnetic>
                <p className="mt-4 text-xs leading-relaxed text-papier/45">
                  {donor === "entreprise"
                    ? "Mécénat d'entreprise : réduction de 60 % du don, dans les plafonds légaux (art. 238 bis du CGI)."
                    : fiscal.coluche.enabled
                      ? `75 % jusqu'à ${formatEuros(fiscal.coluche.ceiling)} de dons par an, puis 66 %, dans la limite de 20 % du revenu imposable.`
                      : "66 % du don, dans la limite de 20 % du revenu imposable."}{" "}
                  {siteConfig.legal.taxReceipts
                    ? "Un reçu fiscal vous est envoyé."
                    : "Valable uniquement sur présentation d'un reçu fiscal."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Toggle({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <div className="inline-flex rounded-full bg-papier p-1">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={cn(
            "h-10 rounded-full px-5 text-sm font-semibold transition-colors",
            value === v ? "bg-encre text-papier" : "text-encre/60 hover:text-encre"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
