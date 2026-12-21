import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();
try {
  await p.$queryRaw`SELECT 1`;
  const users = await p.user.count();
  const actions = await p.action.count();
  const donations = await p.donation.count();
  console.log(JSON.stringify({ database: "ok", users, actions, donations, branch: process.env.NEON_BRANCH_ID }));
} catch (e) {
  console.log(JSON.stringify({ database: "error", message: String(e.message).slice(0, 100) }));
} finally {
  await p.$disconnect();
}