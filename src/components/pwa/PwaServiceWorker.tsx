"use client";

import { useEffect } from "react";

export function PwaServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    let cancelled = false;

    (async () => {
      try {
        const reg = await navigator.serviceWorker.register("/sw-app.js", {
          scope: "/",
          updateViaCache: "none",
        });
        if (cancelled) return;
        await reg.update();
        if (reg.waiting) {
          reg.waiting.postMessage({ type: "SKIP_WAITING" });
        }
      } catch {
        /* hors contexte sécurisé ou navigateur incompatible */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}