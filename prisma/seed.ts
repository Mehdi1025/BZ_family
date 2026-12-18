import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { fallbackActions, fallbackPartners } from "../src/lib/content/fallback";

const prisma = new PrismaClient();

/**
 * Seed : crée/maj le compte admin à partir des variables d'environnement
 * et ajoute les actions + partenaires réels (sans écraser l'existant).
 *
 *   ADMIN_EMAIL=...  ADMIN_PASSWORD=...(12 caractères min.)  npm run db:seed
 */
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (email && password) {
    if (password.length < 12) throw new Error("ADMIN_PASSWORD doit faire au moins 12 caractères.");
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.upsert({
      where: { email },
      update: { passwordHash, role: "ADMIN" },
      create: { email, name: "Administrateur BZ Family", role: "ADMIN", passwordHash },
    });
    console.log(`Compte admin prêt : ${email}`);
  } else {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD absents : compte admin inchangé.");
  }

  await prisma.action.createMany({
    data: fallbackActions.map((a) => ({
      title: a.title,
      slug: a.slug,
      category: a.label,
      summary: a.summary,
      content: a.paragraphs.join("\n\n"),
      imageUrl: a.imageUrl,
      isActive: true,
    })),
    skipDuplicates: true,
  });

  const existingPartners = await prisma.partner.count();
  if (existingPartners === 0) {
    await prisma.partner.createMany({
      data: fallbackPartners.map((p) => ({
        name: p.name,
        type: p.type,
        description: p.description ?? null,
        websiteUrl: p.websiteUrl ?? null,
        logoUrl: p.logoUrl ?? null,
      })),
    });
  }

  console.log(`Seed terminé — ${fallbackActions.length} actions, partenaires réels.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
