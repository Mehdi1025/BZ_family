import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";

const schema = z.object({
  source: z.string().trim().min(1).max(64).optional(),
});

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL?.trim()) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  let source = "button";
  try {
    const raw = await request.json().catch(() => ({}));
    source = schema.parse(raw).source ?? "button";
  } catch {
    return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  }

  try {
    await prisma.donateClick.create({ data: { source } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[donate-click]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}