"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Newspaper, Zap } from "lucide-react";
import { getLenis } from "@/components/experience/SmoothScroll";
import { cn } from "@/lib/utils";

type Mode = "editorial" | "synthese";
const KEY = "bz-view-mode";
const EVT = "bz-view-mode-change";

function read(): Mode {
  try {
    return localStorage.getItem(KEY) === "synthese" ? "synthese" : "editorial";
  } catch {
    return "editorial";
  }
}
function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVT, cb);
  };
}

/**
 * Sélecteur Éditorial / Synthèse : les décideurs pressés (RSE, fondations)
 * basculent en 1 clic sur une vue directe des chiffres et du contact.
 */
export function ViewMode({ editorial, synthese }: { editorial: ReactNode; synthese: ReactNode }) {
  const mode = useSyncExternalStore(subscribe, read, () => "editorial" as Mode);

  function change(m: Mode) {
    try {
      localStorage.setItem(KEY, m);
    } catch {}
    window.dispatchEvent(new Event(EVT));
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }

  return (
    <>
      <div hidden={mode !== "editorial"}>{editorial}</div>
      <div hidden={mode !== "synthese"}>{synthese}</div>
      <div
        role="group"
        aria-label="Mode d'affichage"
        className="fixed bottom-5 left-5 z-40 flex rounded-full border border-encre/15 bg-papier/90 p-1 shadow-card backdrop-blur sm:bottom-8 sm:left-8"
      >
        {(
          [
            ["editorial", "Éditorial", Newspaper],
            ["synthese", "Synthèse", Zap],
          ] as const
        ).map(([m, label, Icon]) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => change(m)}
            className={cn(
              "inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold uppercase tracking-[0.12em] transition-colors",
              mode === m ? "bg-encre text-papier" : "text-encre/60 hover:text-encre"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>
    </>
  );
}
