"use client";

import { useEffect } from "react";

export function PwaServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw-app.js", { scope: "/app/" })
      .catch(() => {
        /* install optionnelle */
      });
  }, []);

  return null;
}