import { NextResponse } from "next/server";
import { z } from "zod";
import { donationCheckoutSchema } from "@/lib/donations/checkout-schema";
import { createHelloAssoCheckout } from "@/lib/donations/helloasso-checkout";
import { siteUrl } from "@/lib/donations/paths";
import { isDonationsCheckoutEnabled } from "@/lib/payments/provider";

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Paiement en ligne non configuré" }, { status: 503 });
  }

  if (!isDonationsCheckoutEnabled()) {
    return NextResponse.json({ error: "Paiement en ligne non configuré" }, { status: 503 });
  }

  let data: z.infer<typeof donationCheckoutSchema>;
  try {
    data = donationCheckoutSchema.parse(await request.json());
  } catch (error) {
    const details = error instanceof z.ZodError ? error.flatten() : undefined;
    return NextResponse.json({ error: "Données invalides", details }, { status: 400 });
  }

  const base = siteUrl(request);

  try {
    const { url } = await createHelloAssoCheckout(data, base);
    return NextResponse.json({ url, provider: "helloasso" });
  } catch (error) {
    console.error("[donations/checkout] helloasso error:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}