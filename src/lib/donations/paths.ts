export function siteUrl(request: Request): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (env) return env;
  return new URL(request.url).origin;
}

export function donationReturnPaths(base: string, returnTo: "site" | "app") {
  if (returnTo === "app") {
    return {
      success: `${base}/app/don/succes`,
      cancel: `${base}/app/don`,
    };
  }
  return {
    success: `${base}/faire-un-don/succes`,
    cancel: `${base}/faire-un-don`,
  };
}