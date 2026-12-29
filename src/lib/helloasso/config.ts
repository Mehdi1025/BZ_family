const SANDBOX_HOST = "api.helloasso-sandbox.com";
const PROD_HOST = "api.helloasso.com";

export function helloAssoApiHost(): string {
  const custom = process.env.HELLOASSO_API_HOST?.trim();
  if (custom) return custom.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return process.env.HELLOASSO_SANDBOX === "true" ? SANDBOX_HOST : PROD_HOST;
}

export function helloAssoApiBase(): string {
  return `https://${helloAssoApiHost()}/v5`;
}

export function helloAssoOAuthUrl(): string {
  return `https://${helloAssoApiHost()}/oauth2/token`;
}

export function helloAssoOrganizationSlug(): string {
  const slug = process.env.HELLOASSO_ORGANIZATION_SLUG?.trim();
  if (!slug) throw new Error("HELLOASSO_ORGANIZATION_SLUG manquant");
  return slug;
}