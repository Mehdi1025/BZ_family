/** Mode don côté client (NEXT_PUBLIC_*). */
export function isHelloAssoWidgetDonMode(): boolean {
  const mode = process.env.NEXT_PUBLIC_HELLOASSO_DON_MODE?.trim().toLowerCase();
  return mode !== "checkout";
}

export function donatePageHash(): "#donner" {
  return "#donner";
}

export function donatePagePath(): "/faire-un-don" | "/app/don" {
  return "/faire-un-don";
}

export function resolveDonateHref(pathname: string): string {
  const base = pathname.startsWith("/app") ? "/app/don" : "/faire-un-don";
  return `${base}#donner`;
}