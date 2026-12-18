import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { sendEventConfirmationEmail } from "@/lib/resend";
import { formatDate } from "@/lib/utils";

const schema = z.object({
  eventId: z.string().min(1).max(64),
  firstName: z.string().trim().min(2).max(80),
  lastName: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: z.string().trim().min(10).max(25),
});

class RegistrationError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Inscriptions en ligne indisponibles" }, { status: 503 });
  }

  let data: z.infer<typeof schema>;
  try {
    data = schema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  }

  try {
    const { registration, event } = await prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: data.eventId } });
      if (!event) throw new RegistrationError(404, "Événement introuvable");

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (event.date < today) throw new RegistrationError(400, "Événement terminé");

      const duplicate = await tx.registration.findFirst({
        where: { eventId: event.id, email: data.email, status: { not: "CANCELLED" } },
      });
      if (duplicate) throw new RegistrationError(409, "Tu es déjà inscrit·e à cet événement");

      // Incrément conditionnel : évite le sur-booking en cas d'inscriptions simultanées.
      const updated = await tx.event.updateMany({
        where: { id: event.id, registeredCount: { lt: event.capacity } },
        data: { registeredCount: { increment: 1 } },
      });
      if (updated.count === 0) throw new RegistrationError(409, "Événement complet");

      const registration = await tx.registration.create({
        data: {
          eventId: event.id,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
          status: "CONFIRMED",
        },
      });
      return { registration, event };
    });

    try {
      await sendEventConfirmationEmail({
        to: data.email,
        firstName: data.firstName,
        eventTitle: event.title,
        eventDate: formatDate(event.date),
        eventLocation: event.location,
      });
    } catch (mailError) {
      console.error("Event confirmation email error:", mailError);
    }

    return NextResponse.json({ success: true, id: registration.id });
  } catch (error) {
    if (error instanceof RegistrationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Register event error:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
