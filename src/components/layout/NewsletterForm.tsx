"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";

/** Inscription à « La lettre du quartier » (arrive dans les messages du back-office). */
export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setStatus("error");
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Newsletter",
          email,
          subject: "Inscription à la lettre du quartier",
          message: `Demande d'inscription à la newsletter : ${email}`,
        }),
      });
      if (!res.ok) throw new Error();
      setStatus("ok");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  if (status === "ok")
    return (
      <p className="flex items-center gap-2 text-papier">
        <Check className="h-5 w-5 text-signal" /> C&apos;est noté, à très vite dans ta boîte mail.
      </p>
    );

  return (
    <form onSubmit={submit} className="w-full max-w-md" noValidate>
      <label htmlFor="newsletter" className="mb-3 block text-[11px] font-semibold uppercase tracking-[0.22em] text-papier/40">
        La lettre du quartier
      </label>
      <div className="flex border-b border-papier/30 focus-within:border-papier">
        <input
          id="newsletter"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          placeholder="ton@email.fr"
          autoComplete="email"
          className="h-14 flex-1 bg-transparent text-lg text-papier outline-none placeholder:text-papier/30"
        />
        <button type="submit" aria-label="S'inscrire" className="flex h-14 w-14 items-center justify-center transition-colors hover:text-signal">
          {status === "loading" ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
        </button>
      </div>
      {status === "error" && <p className="mt-2 text-sm text-signal">Adresse invalide ou envoi impossible, réessaie.</p>}
      <p className="mt-2 text-xs text-papier/40">Une lettre par mois maximum. Désinscription en un clic.</p>
    </form>
  );
}
