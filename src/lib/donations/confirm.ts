import prisma from "@/lib/prisma";
import { microProjects } from "@/lib/content/impact";
import { helloAssoFetch, organizationCheckoutIntentsPath } from "@/lib/helloasso/client";
import { completeDonation } from "@/lib/donations/complete";
import type { ConfirmedDonation } from "@/lib/donations/types";
import { isHelloAssoConfigured } from "@/lib/payments/provider";

export type { ConfirmedDonation } from "@/lib/donations/types";

type HelloAssoIntent = {
  id: number;
  metadata?: { donationId?: string } | string;
  order?: { id?: number; payments?: { state?: string }[] };
};

function readDonationIdFromMetadata(metadata: HelloAssoIntent["metadata"]): string | null {
  if (!metadata) return null;
  if (typeof metadata === "string") {
    try {
      const parsed = JSON.parse(metadata) as { donationId?: string };
      return parsed.donationId ?? null;
    } catch {
      return null;
    }
  }
  return metadata.donationId ?? null;
}

/** Page de remerciement après retour HelloAsso (checkoutIntentId + code). */
export async function confirmDonationReturn(params: {
  checkoutIntentId?: string;
  code?: string;
}): Promise<ConfirmedDonation | null> {
  if (params.checkoutIntentId && params.code === "succeeded") {
    return confirmFromHelloAssoCheckout(params.checkoutIntentId);
  }
  return null;
}

export async function confirmFromHelloAssoCheckout(
  checkoutIntentId: string,
): Promise<ConfirmedDonation | null> {
  if (!process.env.DATABASE_URL || !isHelloAssoConfigured()) return null;
  const id = Number(checkoutIntentId);
  if (!Number.isFinite(id)) return null;

  try {
    const intent = await helloAssoFetch<HelloAssoIntent>(
      `${organizationCheckoutIntentsPath()}/${id}`,
    );
    if (!intent.order) return null;

    const donationId = readDonationIdFromMetadata(intent.metadata);
    if (!donationId) return null;

    const ref = intent.order.id != null ? `ha-order-${intent.order.id}` : `ha-checkout-${id}`;
    return completeDonation(donationId, ref);
  } catch (error) {
    console.error("[donation] confirmation HelloAsso impossible", error);
    return null;
  }
}

/** Lecture seule si le don est déjà validé (webhook). */
export async function confirmedDonationById(id: string): Promise<ConfirmedDonation | null> {
  const donation = await prisma.donation.findUnique({ where: { id } });
  if (!donation || donation.status !== "COMPLETED") return null;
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
}