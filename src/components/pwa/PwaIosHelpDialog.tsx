"use client";

import Link from "next/link";
import { Share, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PwaIosHelpDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-encre/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[101] max-h-[90dvh] w-[min(92vw,22rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-papier p-6 text-encre shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <Dialog.Title className="text-lg font-bold">Installer sur iPhone</Dialog.Title>
            <Dialog.Close
              className="rounded-full p-1 text-encre/50 hover:bg-encre/5"
              aria-label="Fermer"
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-3 text-sm text-encre/75">
            Sur iPhone, l&apos;app s&apos;ajoute depuis <strong>Safari</strong> (pas Chrome).
          </Dialog.Description>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm text-encre/85">
            <li>
              Ouvre{" "}
              <Link href="/app" className="font-semibold text-signal-deep underline">
                la page de l&apos;app
              </Link>{" "}
              dans <strong>Safari</strong>.
            </li>
            <li className="flex items-start gap-2">
              <Share className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>
                Appuie sur <strong>Partager</strong> (icône en bas de l&apos;écran).
              </span>
            </li>
            <li>
              Fais défiler et choisis <strong>Sur l&apos;écran d&apos;accueil</strong>, puis{" "}
              <strong>Ajouter</strong>.
            </li>
          </ol>
          <Link
            href="/app"
            onClick={() => onOpenChange(false)}
            className="mt-6 flex h-12 items-center justify-center rounded-full bg-encre text-sm font-bold text-papier"
          >
            Ouvrir l&apos;app dans Safari
          </Link>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}