import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isDonationsCheckoutEnabled } from "@/lib/payments/provider";

export const dynamic = "force-dynamic";

type Check = "ok" | "missing" | "error";

const env = (name: string): Check => (process.env[name]?.trim() ? "ok" : "missing");

/**
 * Diagnostic de configuration. N'expose JAMAIS d'identifiants, de mots de
 * passe ni de messages d'erreur internes.
 */
export async function GET() {
  const checks: Record<string, Check> = {
    DATABASE_URL: env("DATABASE_URL"),
    AUTH_SECRET: env("AUTH_SECRET"),
    NEXT_PUBLIC_SITE_URL: env("NEXT_PUBLIC_SITE_URL"),
    payments: isDonationsCheckoutEnabled() ? "ok" : "missing",
    HELLOASSO_CLIENT_ID: env("HELLOASSO_CLIENT_ID"),
    HELLOASSO_ORGANIZATION_SLUG: env("HELLOASSO_ORGANIZATION_SLUG"),
    RESEND_API_KEY: env("RESEND_API_KEY"),
    database: "missing",
    admin_account: "missing",
  };

  if (checks.DATABASE_URL === "ok") {
    try {
      await prisma.$queryRaw`SELECT 1`;
      checks.database = "ok";
      const admins = await prisma.user.count({ where: { role: "ADMIN", passwordHash: { not: null } } });
      checks.admin_account = admins > 0 ? "ok" : "missing";
    } catch {
      checks.database = "error";
    }
  }

  const ok = checks.database === "ok" && checks.admin_account === "ok" && checks.AUTH_SECRET === "ok";
  return NextResponse.json({ status: ok ? "ok" : "error", checks }, { status: ok ? 200 : 503 });
}