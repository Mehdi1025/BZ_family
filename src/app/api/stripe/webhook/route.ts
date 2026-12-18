import { NextResponse } from "next/server";
import Stripe from "stripe";
import prisma from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { sendDonationThankYouEmail } from "@/lib/resend";
import { formatCurrency } from "@/lib/utils";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !secret) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }
  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({ error: "Stripe non configuré" }, { status: 503 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const donationId = session.metadata?.donationId;
      const donorName = session.metadata?.donorName ?? "Donateur";
      if (donationId) {
        const existing = await prisma.donation.findUnique({ where: { id: donationId } });
        // Idempotence : Stripe peut renvoyer le même événement plusieurs fois.
        if (existing && existing.status !== "COMPLETED") {
          const reference =
            (typeof session.payment_intent === "string" ? session.payment_intent : null) ??
            (typeof session.subscription === "string" ? session.subscription : null) ??
            session.id;
          const donation = await prisma.donation.update({
            where: { id: donationId },
            data: { status: "COMPLETED", stripePaymentId: existing.stripePaymentId ?? reference },
          });
          try {
            await sendDonationThankYouEmail({
              to: donation.donorEmail,
              donorName,
              amount: formatCurrency(donation.amount),
            });
          } catch (mailError) {
            console.error("Donation thank-you email error:", mailError);
          }
        }
      }
    }

    if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const donationId = session.metadata?.donationId;
      if (donationId) {
        await prisma.donation.updateMany({
          where: { id: donationId, status: "PENDING" },
          data: { status: "FAILED" },
        });
      }
    }
  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json({ error: "Processing error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
