const PAYMENT_ALLOW =
  "payment 'self' https://paymenthub.helloassopay.com https://helloasso.com";

function helloAssoSiteHost(): string {
  return process.env.NEXT_PUBLIC_HELLOASSO_SANDBOX === "true"
    ? "https://www.helloasso-sandbox.com"
    : "https://www.helloasso.com";
}

/** URLs des widgets iframe (Intégrations HelloAsso → formulaire don). */
export function getHelloAssoWidgetUrls() {
  const fullUrl = process.env.NEXT_PUBLIC_HELLOASSO_WIDGET_URL?.trim();
  const lightUrl = process.env.NEXT_PUBLIC_HELLOASSO_WIDGET_LIGHT_URL?.trim();
  const buttonUrl = process.env.NEXT_PUBLIC_HELLOASSO_WIDGET_BUTTON_URL?.trim();

  if (fullUrl && lightUrl && buttonUrl) {
    return { full: fullUrl, light: lightUrl, button: buttonUrl };
  }

  const slug = process.env.NEXT_PUBLIC_HELLOASSO_ORGANIZATION_SLUG?.trim() || "bz-family";
  const formId = process.env.NEXT_PUBLIC_HELLOASSO_FORM_ID?.trim() || "4";
  const base = `${helloAssoSiteHost()}/associations/${slug}/formulaires/${formId}`;

  return {
    full: fullUrl || `${base}/widget`,
    light: lightUrl || `${base}/widget?view=form`,
    button: buttonUrl || `${base}/widget-bouton`,
  };
}

export { PAYMENT_ALLOW };