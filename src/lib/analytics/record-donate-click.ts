/** Enregistre un clic bouton don (fire-and-forget, ne bloque pas la navigation). */
export function recordDonateClick(source = "button") {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({ source: source.slice(0, 64) });
  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/donate-click", blob);
      return;
    }
  } catch {
    // sendBeacon indisponible
  }
  void fetch("/api/analytics/donate-click", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  });
}