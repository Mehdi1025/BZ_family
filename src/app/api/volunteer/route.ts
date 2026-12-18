import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { sendVolunteerNotificationEmail } from "@/lib/resend";

const schema = z.object({
  firstName: z.string().trim().min(2).max(80),
  lastName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(10).max(25),
  availability: z.string().min(1).max(40),
  skills: z.string().trim().min(5).max(2000),
  motivation: z.string().trim().min(20).max(4000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = schema.parse(body);

    const application = await prisma.volunteerApplication.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        availability: data.availability,
        skills: data.skills,
        motivation: data.motivation,
      },
    });

    try {
      await sendVolunteerNotificationEmail({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        availability: data.availability,
      });
    } catch (mailError) {
      console.error("Volunteer notification email error:", mailError);
    }

    return NextResponse.json({ success: true, id: application.id });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Données invalides" }, { status: 400 });
    }
    console.error("Volunteer error:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
