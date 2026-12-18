import prisma from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { microProjects } from "@/lib/content/impact";

export interface ConfirmedDonation {
  id: string;
  n: number;
  amount: number;
  recurring: boolean;
  project: string;
  name: string | null;
  date: string;
}

/**
 * Vérifie une session Stripe (page de remerciement) et confirme le don si
 * le paiement est réellement validé. Idempotent : le webhook peut aussi
 * l'avoir fait. Renvoie null si rien n'est vérifiable.
 */
export async function confirmFromSession(sessionId: string | undefined): Promise<ConfirmedDonation | null> {
  if (!sessionId || !/^cs_[A-Za-z0-9_]+$/.test(sessionId) || !process.env.DATABASE_URL) return null;
  const stripe = getStripe();
  if (!stripe) return null;
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const donationId = session.metadata?.donationId;
    const paid = session.payment_status === "paid" || session.status === "complete";
    if (!donationId || !paid) return null;

    const reference =
      (typeof session.payment_intent === "string" ? session.payment_intent : null) ??
      (typeof session.subscription === "string" ? session.subscription : null) ??
      session.id;

    const existing = await prisma.donation.findUnique({ where: { id: donationId } });
    if (!existing) return null;
    const donation =
      existing.status === "COMPLETED"
        ? existing
        : await prisma.donation.update({
            where: { id: donationId },
            data: { status: "COMPLETED", stripePaymentId: existing.stripePaymentId ?? reference },
          });

    const n = await prisma.donation.count({
      where: { status: "COMPLETED", createdAt: { lte: donation.createdAt } },
    });

    return {
      id: donation.id,
      n,
      amount: donation.amount / 100,
      recurring: donation.recurring,
      project: microProjects.find((p) => p.id === donation.projectId)?.title ?? "Actions générales",
      name: donation.isPublic && donation.publicName ? donation.publicName : null,
      date: donation.createdAt.toISOString(),
    };
  } catch (error) {
    console.error("[donation] confirmation impossible", error);
    return null;
  }
}
