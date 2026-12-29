import prisma from "@/lib/prisma";
import { microProjects } from "@/lib/content/impact";
import type { ConfirmedDonation } from "@/lib/donations/types";
import { sendDonationThankYouEmail } from "@/lib/resend";
import { formatCurrency } from "@/lib/utils";

export async function completeDonation(
  donationId: string,
  paymentReference: string | null,
): Promise<ConfirmedDonation | null> {
  const existing = await prisma.donation.findUnique({ where: { id: donationId } });
  if (!existing) return null;

  const wasCompleted = existing.status === "COMPLETED";
  const donation = wasCompleted
    ? existing
    : await prisma.donation.update({
        where: { id: donationId },
        data: {
          status: "COMPLETED",
          paymentRef: existing.paymentRef ?? paymentReference,
        },
      });

  if (!wasCompleted) {
    try {
      await sendDonationThankYouEmail({
        to: donation.donorEmail,
        donorName: donation.donorName ?? "Donateur",
        amount: formatCurrency(donation.amount),
      });
    } catch (mailError) {
      console.error("Donation thank-you email error:", mailError);
    }
  }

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

export async function failDonation(donationId: string) {
  const existing = await prisma.donation.findUnique({ where: { id: donationId } });
  if (!existing || existing.status !== "PENDING") return;
  await prisma.donation.update({
    where: { id: donationId },
    data: { status: "FAILED" },
  });
}