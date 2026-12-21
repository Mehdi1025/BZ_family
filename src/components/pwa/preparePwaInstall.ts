"use client";

/** Enregistre le SW et recharge une fois si besoin pour que Chrome puisse proposer l’install. */
export async function preparePwaInstall(): Promise<"ready" | "reloading" | "unsupported"> {
  if (!("serviceWorker" in navigator)) return "unsupported";

  try {
    const reg = await navigator.serviceWorker.register("/sw-app.js", {
      scope: "/",
      updateViaCache: "none",
    });
    await reg.update();
    await navigator.serviceWorker.ready;

    if (navigator.serviceWorker.controller) return "ready";

    const reloaded = sessionStorage.getItem("bz-pwa-sw-reload") === "1";
    if (!reloaded && reg.active) {
      sessionStorage.setItem("bz-pwa-sw-reload", "1");
      window.location.reload();
      return "reloading";
    }

    return "ready";
  } catch {
    return "unsupported";
  }
}