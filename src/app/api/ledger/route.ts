import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { microProjects } from "@/lib/content/impact";

export const revalidate = 60;

export interface LedgerEntry {
  id: string;
  n: number;
  amount: number; // en euros
  date: string;
  project: string;
  name: string | null;
  recurring: boolean;
}

/**
 * Grand Livre public : uniquement les dons payés, anonymes par défaut.
 * Aucun e-mail ni nom complet n'est jamais exposé.
 */
export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ entries: [], total: 0, sum: 0, configured: false });
  }
  try {
    const rows = await prisma.donation.findMany({
      where: { status: "COMPLETED" },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        amount: true,
        createdAt: true,
        projectId: true,
        isPublic: true,
        publicName: true,
        recurring: true,
      },
      take: 2000,
    });
    const entries: LedgerEntry[] = rows.map((r, i) => ({
      id: r.id,
      n: i + 1,
      amount: r.amount / 100,
      date: r.createdAt.toISOString(),
      project: microProjects.find((p) => p.id === r.projectId)?.title ?? "Actions générales",
      name: r.isPublic && r.publicName ? r.publicName.split(" ")[0].slice(0, 24) : null,
      recurring: r.recurring,
    }));
    return NextResponse.json({
      entries,
      total: entries.length,
      sum: entries.reduce((s, e) => s + e.amount, 0),
      configured: true,
    });
  } catch (error) {
    console.error("[ledger]", error);
    return NextResponse.json({ entries: [], total: 0, sum: 0, configured: false });
  }
}
