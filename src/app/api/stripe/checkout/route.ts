import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { microProjects } from "@/lib/content/impact";

const schema = z.object({
  amount: z.number().int().min(100).max(10_000_000), // en centimes : 1 € → 100 000 €
  donorName: z.string().trim().min(2).max(120),
  donorEmail: z.string().trim().email().max(200),
  frequency: z.enum(["once", "monthly"]).default("once"),
  projectId: z.string().max(80).optional(),
  showName: z.boolean().optional().default(false),
  wantsReceipt: z.boolean().optional().default(false),
  returnTo: z.enum(["site", "app"]).optional().default("site"),
});

function siteUrl(request: Request) {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (env) return env;
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  const stripe = getStripe();
  if (!stripe || !process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Paiement en ligne non configuré" }, { status: 503 });
  }

  let data: z.infer<typeof schema>;
  try {
    data = schema.parse(await request.json());
  } catch (error) {
    const details = error instanceof z.ZodError ? error.flatten() : undefined;
    return NextResponse.json({ error: "Données invalides", details }, { status: 400 });
  }

  const project = microProjects.find((p) => p.id === data.projectId);
  const recurring = data.frequency === "monthly";
  const base = siteUrl(request);
  const donPaths =
    data.returnTo === "app"
      ? { success: `${base}/app/don/succes`, cancel: `${base}/app/don` }
      : { success: `${base}/faire-un-don/succes`, cancel: `${base}/faire-un-don` };

  try {
    const donation = await prisma.donation.create({
      data: {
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

    const productName = project ? `Don fléché — ${project.title}` : "Don à BZ Family";
    const metadata = {
      donationId: donation.id,
      donorName: data.donorName,
      projectId: project?.id ?? "",
      wantsReceipt: String(data.wantsReceipt),
    };

    const session = await stripe.checkout.sessions.create({
      mode: recurring ? "subscription" : "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: data.amount,
            product_data: {
              name: productName,
              description: "Soutien aux actions de BZ Family à Bourtzwiller (Mulhouse)",
            },
            ...(recurring ? { recurring: { interval: "month" as const } } : {}),
          },
        },
      ],
      customer_email: data.donorEmail,
      locale: "fr",
      success_url: `${donPaths.success}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: donPaths.cancel,
      metadata,
      ...(recurring ? { subscription_data: { metadata } } : { payment_intent_data: { metadata } }),
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
