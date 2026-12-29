import type { Metadata } from "next";
import Link from "next/link";
import { LineReveal } from "@/components/motion/LineReveal";
import { LivingLedger } from "@/components/home/LivingLedger";
import { ImpactCertificate } from "@/components/experience/ImpactCertificate";
import { confirmDonationReturn } from "@/lib/donations/confirm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Merci pour ton don",
  robots: { index: false },
};

type Props = {
  searchParams: Promise<{ checkoutIntentId?: string; code?: string }>;
};

export default async function DonationSuccessPage({ searchParams }: Props) {
  const { checkoutIntentId, code } = await searchParams;
  const donation = await confirmDonationReturn({ checkoutIntentId, code });

  return (
    <>
      <section className="container-bz pb-16 pt-32 lg:pt-44">
        <p className="kicker">Don {donation ? "confirmé" : "reçu"}</p>
        <LineReveal
          as="h1"
          immediate
          className="display mt-7 text-display-lg"
          lines={["Merci.", <span key="m" className="serif-accent text-signal-deep">Vraiment.</span>]}
        />
        <p className="mt-8 max-w-xl text-xl text-encre/70">
          {donation
            ? `Ton point vient de s'allumer dans le Grand Livre : entrée n° ${String(donation.n).padStart(4, "0")}. Un e-mail de confirmation t'a été envoyé.`
            : "Ton paiement est en cours de confirmation. Tu recevras un e-mail dès qu'il sera validé."}
        </p>
      </section>

      {donation && <ImpactCertificate donation={donation} />}

      <LivingLedger highlightId={donation?.id} />

      <section className="container-bz flex flex-wrap gap-3 py-16">
        <Link href="/" className="inline-flex h-14 items-center rounded-full bg-encre px-7 font-bold text-papier">
          Retour à l&apos;accueil
        </Link>
        <Link href="/nos-actions" className="inline-flex h-14 items-center rounded-full border border-encre/20 px-7 font-semibold">
          Voir nos actions
        </Link>
      </section>
    </>
  );
}
