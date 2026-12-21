"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PwaIosHelpDialog } from "@/components/pwa/PwaIosHelpDialog";
import { isIosDevice, usePwaInstall } from "@/components/pwa/usePwaInstall";

export function PwaInstallFromQuery() {
  const params = useSearchParams();
  const wantInstall =
    params.get("install") === "1" || params.get("install") === "true";
  const { installed, showIosHelp } = usePwaInstall();
  const [iosOpen, setIosOpen] = useState(false);

  useEffect(() => {
    if (!wantInstall || installed) return;
    if (showIosHelp || isIosDevice()) setIosOpen(true);
  }, [wantInstall, installed, showIosHelp]);

  return <PwaIosHelpDialog open={iosOpen} onOpenChange={setIosOpen} />;
}