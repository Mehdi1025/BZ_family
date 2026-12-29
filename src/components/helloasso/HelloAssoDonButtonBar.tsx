"use client";

import { HelloAssoWidget } from "@/components/helloasso/HelloAssoWidget";
import { getHelloAssoWidgetUrls } from "@/lib/helloasso/widget-urls";
import { cn } from "@/lib/utils";

/** Bandeau HelloAsso « bouton personnalisé » (~70px). */
export function HelloAssoDonButtonBar({ className }: { className?: string }) {
  const { button } = getHelloAssoWidgetUrls();
  return (
    <div className={cn("min-h-[70px] w-full max-w-[280px] overflow-hidden", className)}>
      <HelloAssoWidget src={button} variant="button" title="Faire un don — HelloAsso" />
    </div>
  );
}