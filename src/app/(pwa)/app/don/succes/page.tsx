import type { Metadata } from "next";
import Link from "next/link";
import { confirmDonationReturn } from "@/lib/donations/confirm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Merci",
  robots: { index: false },
};

type Props = {
  searchParams: Promise<{ checkoutIntentId?: string; code?: string }>;
};

export default async function PwaDonSuccessPage({ searchParams }: Props) {
  const { checkoutIntentId, code } = await searchParams;
  const donation = await confirmDonationReturn({ checkoutIntentId, code });

  return (
    <div className="space-y-8 pb-4 pt-4 text-center">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">
          Don {donation ? "confirmé" : "en cours"}
        </p>
        <h1 className="display mt-4 text-5xl">Merci.</h1>
        <p className="mx-auto mt-4 max-w-sm text-sm text-encre/70">
          {donation
            ? `Ton don est enregistré (entrée n° ${String(donation.n).padStart(4, "0")}). Un e-mail de confirmation t'a été envoyé.`
            : "Ton paiement est en cours de validation. Tu recevras un e-mail dès confirmation."}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Link
          href="/app"
          className="flex h-12 items-center justify-center rounded-full bg-encre text-sm font-bold text-papier"
        >
          Retour à l&apos;app
        </Link>
        <Link
          href="/app/evenements"
          className="flex h-12 items-center justify-center rounded-full border border-encre/20 text-sm font-semibold"
        >
          Voir l&apos;agenda
        </Link>
      </div>
    </div>
  );
}