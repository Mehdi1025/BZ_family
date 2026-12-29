export function isHelloAssoConfigured(): boolean {
  return Boolean(
    process.env.HELLOASSO_CLIENT_ID?.trim() &&
      process.env.HELLOASSO_CLIENT_SECRET?.trim() &&
      process.env.HELLOASSO_ORGANIZATION_SLUG?.trim(),
  );
}

export function isDonationsCheckoutEnabled(): boolean {
  return isHelloAssoConfigured();
}

export function paymentProviderPublicLabel(): string {
  return "HelloAsso";
}