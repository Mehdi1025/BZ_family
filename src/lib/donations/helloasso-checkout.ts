import { microProjects } from "@/lib/content/impact";
import { helloAssoFetch, organizationCheckoutIntentsPath } from "@/lib/helloasso/client";
import { splitDonorName } from "@/lib/helloasso/payer";
import type { DonationCheckoutInput } from "@/lib/donations/checkout-schema";
import { donationReturnPaths } from "@/lib/donations/paths";
import prisma from "@/lib/prisma";

const MONTHLY_INSTALLMENTS = 12;

function monthlyTerms(amountCents: number): { amount: number; date: string }[] {
  const terms: { amount: number; date: string }[] = [];
  const start = new Date();
  for (let i = 1; i < MONTHLY_INSTALLMENTS; i++) {
    const d = new Date(start);
    d.setMonth(d.getMonth() + i);
    terms.push({ amount: amountCents, date: d.toISOString().slice(0, 10) });
  }
  return terms;
}

type CheckoutIntentResponse = {
  id: number;
  redirectUrl: string;
};

export async function createHelloAssoCheckout(
  data: DonationCheckoutInput,
  baseUrl: string,
): Promise<{ url: string }> {
  const project = microProjects.find((p) => p.id === data.projectId);
  const recurring = data.frequency === "monthly";
  const donPaths = donationReturnPaths(baseUrl, data.returnTo);

  const donation = await prisma.donation.create({
    data: {
      provider: "HELLOASSO",
      amount: data.amount,
      donorEmail: data.donorEmail,
      donorName: data.donorName,
      status: "PENDING",
      projectId: project?.id ?? null,
      recurring,
      isPublic: data.showName,
      publicName: data.showName ? data.donorName.split(/\s+/)[0] : null,
    },
  });

  const productName = (
    project ? `Don fléché — ${project.title}` : "Don à BZ Family"
  ).slice(0, 250);

  const returnUrl = donPaths.success;
  const errorUrl = `${donPaths.cancel}?paiement=erreur`;
  const backUrl = donPaths.cancel;

  const onceAmount = data.amount;
  const totalAmount = recurring ? onceAmount * MONTHLY_INSTALLMENTS : onceAmount;
  const initialAmount = onceAmount;
  const terms = recurring ? monthlyTerms(onceAmount) : undefined;

  const { firstName, lastName } = splitDonorName(data.donorName);

  const body = {
    totalAmount,
    initialAmount,
    itemName: productName,
    backUrl,
    errorUrl,
    returnUrl,
    containsDonation: true,
    ...(terms?.length ? { terms } : {}),
    payer: {
      firstName,
      lastName,
      email: data.donorEmail,
      country: "FRA",
    },
    metadata: {
      donationId: donation.id,
      wantsReceipt: String(data.wantsReceipt),
      projectId: project?.id ?? "",
    },
  };

  const intent = await helloAssoFetch<CheckoutIntentResponse>(organizationCheckoutIntentsPath(), {
    method: "POST",
    json: body,
  });

  if (!intent.redirectUrl) {
    throw new Error("HelloAsso n'a pas renvoyé d'URL de paiement");
  }

  return { url: intent.redirectUrl };
}