/**
 * Génère .env.vercel à partir de .env (import Vercel → Environment Variables).
 * Usage: node scripts/prepare-vercel-env.mjs
 *        VERCEL_PROD_URL=https://xxx.vercel.app node scripts/prepare-vercel-env.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(root, ".env");
const outPath = path.join(root, ".env.vercel");

const PROD_URL = (process.env.VERCEL_PROD_URL ?? "https://bz-family-ten.vercel.app").replace(
  /\/$/,
  "",
);

if (!fs.existsSync(envPath)) {
  console.error("Fichier .env introuvable à la racine du projet.");
  process.exit(1);
}

const raw = fs.readFileSync(envPath, "utf8");
const vars = new Map();

for (const line of raw.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq === -1) continue;
  const key = trimmed.slice(0, eq).trim();
  let val = trimmed.slice(eq + 1).trim();
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    val = val.slice(1, -1);
  }
  vars.set(key, val);
}

/** Pas nécessaires sur Vercel au runtime */
for (const drop of ["ADMIN_PASSWORD"]) vars.delete(drop);

vars.set("AUTH_URL", PROD_URL);
vars.set("NEXT_PUBLIC_SITE_URL", PROD_URL);
if (!vars.has("NEXT_PUBLIC_CONTACT_EMAIL") && vars.has("RESEND_FROM_EMAIL")) {
  vars.set("NEXT_PUBLIC_CONTACT_EMAIL", vars.get("RESEND_FROM_EMAIL"));
}
if (!vars.has("NEXT_PUBLIC_SITE_NAME")) vars.set("NEXT_PUBLIC_SITE_NAME", "BZ Family");

const order = [
  "DATABASE_URL",
  "DIRECT_URL",
  "DATABASE_URL_UNPOOLED",
  "AUTH_SECRET",
  "AUTH_URL",
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SITE_NAME",
  "NEXT_PUBLIC_CONTACT_EMAIL",
  "HELLOASSO_CLIENT_ID",
  "HELLOASSO_CLIENT_SECRET",
  "HELLOASSO_ORGANIZATION_SLUG",
  "HELLOASSO_SANDBOX",
  "HELLOASSO_REFRESH_TOKEN",
  "NEXT_PUBLIC_HELLOASSO_DON_MODE",
  "NEXT_PUBLIC_HELLOASSO_ORGANIZATION_SLUG",
  "NEXT_PUBLIC_HELLOASSO_FORM_ID",
  "NEXT_PUBLIC_HELLOASSO_WIDGET_URL",
  "NEXT_PUBLIC_HELLOASSO_WIDGET_LIGHT_URL",
  "NEXT_PUBLIC_HELLOASSO_WIDGET_BUTTON_URL",
  "RESEND_API_KEY",
  "RESEND_FROM_EMAIL",
  "ADMIN_EMAIL",
  "NEON_BRANCH",
  "NEON_BRANCH_ID",
];

const lines = [
  "# Vercel → Settings → Environment Variables → Import .env",
  "# Cocher Production + Preview (+ Development si tu testes des previews locales)",
  `# URL publique (AUTH_URL / NEXT_PUBLIC_SITE_URL) : ${PROD_URL}`,
  "# Puis Deployments → Redeploy",
  "",
];

const written = new Set();
for (const key of order) {
  if (!vars.has(key)) continue;
  lines.push(`${key}=${vars.get(key)}`);
  written.add(key);
}
for (const [key, val] of vars) {
  if (written.has(key)) continue;
  lines.push(`${key}=${val}`);
}

const conflictKeys = new Set([
  "DIRECT_URL",
  "AUTH_SECRET",
  "AUTH_URL",
  "NEXT_PUBLIC_SITE_URL",
]);

fs.writeFileSync(outPath, lines.join("\n") + "\n", "utf8");

const restePath = path.join(root, ".env.vercel.reste");
const resteLines = [
  "# Import si les 4 variables ci-dessous existent déjà sur Vercel (sans doublon) :",
  "# DIRECT_URL, AUTH_SECRET, AUTH_URL, NEXT_PUBLIC_SITE_URL",
  `# Mettre à jour ces 4 à la main avec les valeurs du fichier .env.vercel`,
  `# URL prod : ${PROD_URL}`,
  "",
];
for (const line of lines) {
  if (!line || line.startsWith("#")) continue;
  const key = line.slice(0, line.indexOf("="));
  if (conflictKeys.has(key)) continue;
  resteLines.push(line);
}
fs.writeFileSync(restePath, resteLines.join("\n") + "\n", "utf8");

const conflictsPath = path.join(root, ".env.vercel.conflicts");
const conflictLines = [
  "# À coller via Edit sur Vercel (Production + Preview) si l'import bloque :",
  `# URL prod : ${PROD_URL}`,
  "",
];
for (const key of conflictKeys) {
  if (vars.has(key)) conflictLines.push(`${key}=${vars.get(key)}`);
}
fs.writeFileSync(conflictsPath, conflictLines.join("\n") + "\n", "utf8");

console.log(`Écrit : ${outPath}`);
console.log(`Écrit : ${restePath} (sans les 4 variables déjà sur Vercel)`);
console.log(`Écrit : ${conflictsPath} (mise à jour manuelle des 4 doublons)`);
console.log(`URL prod : ${PROD_URL}`);
console.log("Vercel → Settings → Environment Variables → Import .env → cocher Production + Preview");