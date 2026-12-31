"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Loader2, Lock, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { recordDonateClick } from "@/lib/analytics/record-donate-click";
import { isHelloAssoWidgetDonMode, resolveDonateHref } from "@/lib/helloasso/don-mode";
import { getLenis } from "@/components/experience/SmoothScroll";
import { siteConfig } from "@/lib/site";
import { costAfterTax, microProjects, tierFor } from "@/lib/content/impact";
import { publicPaymentLabel } from "@/lib/payments/public";
import { cn, formatEuros } from "@/lib/utils";

export type Frequency = "once" | "monthly";

interface OpenOptions {
  amount?: number;
  frequency?: Frequency;
  projectId?: string;
}

interface DonateContextValue {
  open: (opts?: OpenOptions) => void;
}

const DonateContext = createContext<DonateContextValue | null>(null);

export function useDonate() {
  const ctx = useContext(DonateContext);
  if (!ctx) throw new Error("useDonate doit être utilisé dans <DonateProvider>");
  return ctx;
}

const PRESETS: Record<Frequency, number[]> = {
  once: [20, 50, 120, 300],
  monthly: [10, 20, 40, 80],
};

type Status = "idle" | "loading" | "unavailable" | "error";

export function DonateProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState(50);
  const [custom, setCustom] = useState("");
  const [frequency, setFrequency] = useState<Frequency>("once");
  const [projectId, setProjectId] = useState<string | undefined>();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [receipt, setReceipt] = useState(true);
  const [showName, setShowName] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [fieldError, setFieldError] = useState<string | null>(null);

  const open = useCallback((opts?: OpenOptions) => {
    if (opts?.frequency) setFrequency(opts.frequency);
    if (opts?.amount) {
      setAmount(opts.amount);
      setCustom(
        PRESETS[opts.frequency ?? "once"].includes(opts.amount) ? "" : String(opts.amount)
      );
    }
    setProjectId(opts?.projectId);
    setStatus("idle");
    setFieldError(null);
    setIsOpen(true);
  }, []);

  // Pause du scroll fluide pendant que le tiroir est ouvert
  useEffect(() => {
    const lenis = getLenis();
    if (isOpen) lenis?.stop();
    else lenis?.start();
  }, [isOpen]);

  const project = microProjects.find((p) => p.id === projectId);
  const tier = tierFor(amount);
  const yearly = frequency === "monthly" ? amount * 12 : amount;
  const tax = costAfterTax(yearly);
  const taxReceipts = siteConfig.legal.taxReceipts;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!Number.isFinite(amount) || amount < 1) return setFieldError("Montant minimum : 1 €");
    if (name.trim().length < 2) return setFieldError("Indique ton nom");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setFieldError("Adresse e-mail invalide");
    setFieldError(null);
    setStatus("loading");
    const returnTo =
      typeof window !== "undefined" && window.location.pathname.startsWith("/app")
        ? "app"
        : "site";
    try {
      const res = await fetch("/api/donations/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Math.round(amount * 100),
          donorName: name.trim(),
          donorEmail: email.trim(),
          frequency,
          projectId,
          wantsReceipt: taxReceipts && receipt,
          showName,
          returnTo,
        }),
      });
      if (res.status === 503) return setStatus("unavailable");
      const data = (await res.json().catch(() => ({}))) as { url?: string };
      if (!res.ok || !data.url) throw new Error("checkout");
      window.location.assign(data.url);
    } catch {
      setStatus("error");
    }
  }

  const value = useMemo(() => ({ open }), [open]);

  return (
    <DonateContext.Provider value={value}>
      {children}
      <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
        <AnimatePresence>
          {isOpen && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  className="fixed inset-0 z-[80] bg-encre/60 backdrop-blur-[2px]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              </Dialog.Overlay>
              <Dialog.Content asChild forceMount aria-describedby={undefined}>
                <motion.aside
                  data-lenis-prevent
                  className="fixed inset-y-0 right-0 z-[81] flex w-full max-w-[520px] flex-col overflow-y-auto bg-papier text-encre shadow-lift outline-none"
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ type: "tween", duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
                >
                  <div className="flex items-center justify-between border-b border-line px-6 py-5 sm:px-8">
                    <Dialog.Title className="display text-3xl">Faire un don</Dialog.Title>
                    <Dialog.Close
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-encre/15 transition hover:bg-encre hover:text-papier"
                      aria-label="Fermer"
                    >
                      <X className="h-5 w-5" />
                    </Dialog.Close>
                  </div>

                  <form onSubmit={submit} className="flex flex-1 flex-col gap-7 px-6 py-7 sm:px-8">
                    {project && (
                      <div className="rounded-2xl bg-encre p-4 text-papier">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-papier/55">
                          Don fléché
                        </p>
                        <p className="mt-1 font-semibold">{project.title}</p>
                      </div>
                    )}

                    {/* Fréquence */}
                    <fieldset>
                      <legend className="kicker mb-3">Fréquence</legend>
                      <div className="grid grid-cols-2 rounded-full bg-papier-deep p-1">
                        {(["once", "monthly"] as const).map((f) => (
                          <button
                            key={f}
                            type="button"
                            aria-pressed={frequency === f}
                            onClick={() => {
                              setFrequency(f);
                              setAmount(PRESETS[f][1]);
                              setCustom("");
                            }}
                            className={cn(
                              "relative h-11 rounded-full text-sm font-semibold transition-colors",
                              frequency === f ? "text-papier" : "text-encre/70 hover:text-encre"
                            )}
                          >
                            {frequency === f && (
                              <motion.span
                                layoutId="freq-pill"
                                className="absolute inset-0 rounded-full bg-encre"
                                transition={{ type: "spring", stiffness: 400, damping: 34 }}
                              />
                            )}
                            <span className="relative">{f === "once" ? "Une fois" : "Chaque mois"}</span>
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    {/* Montant */}
                    <fieldset>
                      <legend className="kicker mb-3">Montant</legend>
                      <div className="grid grid-cols-4 gap-2">
                        {PRESETS[frequency].map((v) => (
                          <button
                            key={v}
                            type="button"
                            aria-pressed={!custom && amount === v}
                            onClick={() => {
                              setAmount(v);
                              setCustom("");
                            }}
                            className={cn(
                              "h-14 rounded-2xl border text-lg font-bold tabular-nums transition",
                              !custom && amount === v
                                ? "border-encre bg-encre text-papier"
                                : "border-encre/15 hover:border-encre"
                            )}
                          >
                            {v} €
                          </button>
                        ))}
                      </div>
                      <label className="mt-3 flex h-14 items-center gap-3 rounded-2xl border border-encre/15 bg-card px-4 focus-within:border-encre">
                        <span className="text-sm text-muted-foreground">Autre montant</span>
                        <input
                          inputMode="decimal"
                          value={custom}
                          onChange={(e) => {
                            const raw = e.target.value.replace(",", ".").replace(/[^\d.]/g, "");
                            setCustom(raw);
                            const n = parseFloat(raw);
                            setAmount(Number.isFinite(n) ? n : 0);
                          }}
                          placeholder="—"
                          className="w-full bg-transparent text-right text-lg font-bold tabular-nums outline-none"
                          aria-label="Montant libre en euros"
                        />
                        <span className="font-bold">€</span>
                      </label>
                    </fieldset>

                    {/* Impact en direct */}
                    <div className="rounded-2xl border border-encre/10 bg-card p-5">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={tier.title + frequency}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.25 }}
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                            {frequency === "monthly" ? "Sur un an, ton don finance" : "Ton don finance"}
                          </p>
                          <p className="mt-1 text-lg font-semibold leading-snug">
                            {tierFor(yearly).title}{" "}
                            <span className="font-normal text-muted-foreground">{tierFor(yearly).detail}</span>
                          </p>
                        </motion.div>
                      </AnimatePresence>
                      {amount >= 1 && (
                        <div className="mt-4 flex items-end justify-between border-t border-line pt-4 text-sm">
                          <span className="text-muted-foreground">
                            Coût réel après réduction d&apos;impôt ({Math.round(tax.rate * 100)} %)
                            {frequency === "monthly" ? ", sur un an" : ""}
                          </span>
                          <span className="display text-3xl">{formatEuros(tax.cost, tax.cost % 1 ? 2 : 0)}</span>
                        </div>
                      )}
                      {!taxReceipts && (
                        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                          La réduction d&apos;impôt ne s&apos;applique que sur présentation d&apos;un reçu fiscal.
                          Écris-nous pour savoir si ton don y ouvre droit.
                        </p>
                      )}
                    </div>

                    {/* Coordonnées */}
                    <div className="grid gap-3">
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nom et prénom"
                        autoComplete="name"
                        aria-label="Nom et prénom"
                        className="h-14 rounded-2xl border border-encre/15 bg-card px-4 outline-none focus:border-encre"
                      />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="E-mail (pour le reçu)"
                        autoComplete="email"
                        aria-label="Adresse e-mail"
                        className="h-14 rounded-2xl border border-encre/15 bg-card px-4 outline-none focus:border-encre"
                      />
                      <Checkbox checked={showName} onChange={setShowName}>
                        Afficher mon prénom dans le Grand Livre (sinon : anonyme)
                      </Checkbox>
                      {taxReceipts && (
                        <Checkbox checked={receipt} onChange={setReceipt}>
                          Je souhaite recevoir un reçu fiscal
                        </Checkbox>
                      )}
                    </div>

                    {fieldError && <p className="text-sm font-medium text-destructive">{fieldError}</p>}

                    {status === "unavailable" && (
                      <div className="rounded-2xl bg-jaune/30 p-4 text-sm leading-relaxed">
                        Le paiement en ligne n&apos;est pas encore activé. Pour faire un don dès maintenant,
                        écris-nous à{" "}
                        <a className="font-semibold underline" href={`mailto:${siteConfig.email}?subject=Don`}>
                          {siteConfig.email}
                        </a>{" "}
                        ou sur{" "}
                        <a className="font-semibold underline" href={siteConfig.social.instagram.url} target="_blank" rel="noopener noreferrer">
                          Instagram
                        </a>
                        .
                      </div>
                    )}
                    {status === "error" && (
                      <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
                        Le paiement n&apos;a pas pu démarrer. Réessaie dans un instant.
                      </p>
                    )}

                    <div className="mt-auto space-y-3 pt-2">
                      <button
                        type="submit"
                        disabled={status === "loading"}
                        className="group flex h-16 w-full items-center justify-between rounded-full bg-signal px-7 text-base font-bold text-white transition hover:bg-encre hover:text-papier disabled:opacity-60"
                      >
                        <span>
                          Donner {amount >= 1 ? formatEuros(amount, amount % 1 ? 2 : 0) : ""}
                          {frequency === "monthly" ? " / mois" : ""}
                        </span>
                        {status === "loading" ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                        )}
                      </button>
                      <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                        <Lock className="h-3.5 w-3.5" /> Paiement sécurisé par {publicPaymentLabel()}
                        {frequency === "monthly" ? " · 12 mensualités via HelloAsso" : ""}
                      </p>
                    </div>
                  </form>
                </motion.aside>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </DonateContext.Provider>
  );
}

/** Bouton don : widget HelloAsso (#donner) ou tiroir checkout API. */
export function DonateButton({
  children,
  className,
  amount,
  frequency,
  projectId,
  cursorLabel = "Donner",
  trackSource = "button",
}: {
  children: ReactNode;
  className?: string;
  amount?: number;
  frequency?: Frequency;
  projectId?: string;
  cursorLabel?: string;
  /** Libellé pour les stats admin (ex. header, hero). */
  trackSource?: string;
}) {
  const { open } = useDonate();
  const pathname = usePathname();
  const widgetMode = isHelloAssoWidgetDonMode();

  const onDonateIntent = () => recordDonateClick(trackSource);

  if (widgetMode) {
    const href = resolveDonateHref(pathname ?? "/");
    return (
      <Link
        href={href}
        data-cursor={cursorLabel}
        className={className}
        onClick={onDonateIntent}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      data-cursor={cursorLabel}
      onClick={() => {
        onDonateIntent();
        open({ amount, frequency, projectId });
      }}
      className={className}
    >
      {children}
    </button>
  );
}

function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition peer-focus-visible:ring-2 peer-focus-visible:ring-signal",
          checked ? "border-encre bg-encre text-papier" : "border-encre/30"
        )}
      >
        {checked && <Check className="h-4 w-4" />}
      </span>
      {children}
    </label>
  );
}
