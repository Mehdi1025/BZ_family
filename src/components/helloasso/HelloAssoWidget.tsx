"use client";

import { useEffect, useId } from "react";
import { PAYMENT_ALLOW } from "@/lib/helloasso/widget-urls";
import { cn } from "@/lib/utils";

export type HelloAssoWidgetVariant = "full" | "light" | "button";

const VARIANT_CLASS: Record<HelloAssoWidgetVariant, string> = {
  full: "w-full border-none",
  light: "mx-auto w-full min-w-[300px] max-w-[26rem] border-none",
  button: "h-[70px] w-full border-none",
};

const DEFAULT_HEIGHT: Record<HelloAssoWidgetVariant, number> = {
  full: 750,
  light: 750,
  button: 70,
};

export function HelloAssoWidget({
  src,
  variant,
  className,
  defaultHeight,
  title = "Formulaire de don HelloAsso — BZ Family",
}: {
  src: string;
  variant: HelloAssoWidgetVariant;
  className?: string;
  defaultHeight?: number;
  title?: string;
}) {
  const reactId = useId();
  const iframeId = `haWidget-${reactId.replace(/:/g, "")}`;
  const height = defaultHeight ?? DEFAULT_HEIGHT[variant];

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const el = document.getElementById(iframeId) as HTMLIFrameElement | null;
      if (!el || e.source !== el.contentWindow) return;
      const data = e.data as { height?: unknown } | null;
      if (!data || typeof data.height !== "number" || data.height <= 0) return;
      el.style.height = `${data.height}px`;
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [iframeId]);

  return (
    <iframe
      id={iframeId}
      title={title}
      src={src}
      {...{ allowtransparency: "true" }}
      scrolling="auto"
      allow={variant === "button" ? undefined : PAYMENT_ALLOW}
      className={cn(VARIANT_CLASS[variant], className)}
      style={{ height, border: "none" }}
    />
  );
}