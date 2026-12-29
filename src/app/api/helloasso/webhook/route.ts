import { NextResponse } from "next/server";
import { completeDonation, failDonation } from "@/lib/donations/complete";

type HelloAssoNotification = {
  eventType?: string;
  metadata?: { donationId?: string } | string;
  data?: {
    state?: string;
    order?: { id?: number; checkoutIntentId?: number };
    id?: number;
  };
};

function donationIdFromMetadata(metadata: HelloAssoNotification["metadata"]): string | null {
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

export async function POST(request: Request) {
  let payload: HelloAssoNotification;
  try {
    payload = (await request.json()) as HelloAssoNotification;
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  const donationId = donationIdFromMetadata(payload.metadata);
  if (!donationId) {
    return NextResponse.json({ received: true });
  }

  const eventType = payload.eventType;
  const paymentState = payload.data?.state;

  try {
    if (eventType === "Payment" && paymentState === "Authorized") {
      const orderId = payload.data?.order?.id ?? payload.data?.id;
      const ref = orderId != null ? `ha-order-${orderId}` : null;
      await completeDonation(donationId, ref);
    } else if (eventType === "Order") {
      const orderId = payload.data?.id;
      await completeDonation(donationId, orderId != null ? `ha-order-${orderId}` : null);
    } else if (eventType === "Payment" && paymentState === "Refused") {
      await failDonation(donationId);
    }
  } catch (error) {
    console.error("[helloasso/webhook]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}