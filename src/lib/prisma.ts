import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    // En dev, ne pas logger chaque requête en échec : Next affiche une overlay
    // d’erreur alors que le site utilise les contenus de secours (queries.ts).
    log:
      process.env.PRISMA_LOG === "1"
        ? ["error", "warn"]
        : process.env.NODE_ENV === "development"
          ? []
          : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
