import Link from "next/link";
import Image from "next/image";
import { ExternalLink } from "lucide-react";

type PwaHeaderProps = {
  title?: string;
  backHref?: string;
};

export function PwaHeader({ title, backHref }: PwaHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-encre/10 bg-papier/95 backdrop-blur-md">
      <div
        className="flex items-center justify-between gap-3 px-4 py-3"
        style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {backHref ? (
            <>
              <Link href={backHref} className="shrink-0 text-sm font-semibold text-encre/60">
                ← Retour
              </Link>
              {title ? <h1 className="truncate text-sm font-bold text-encre">{title}</h1> : null}
            </>
          ) : (
            <Link href="/app" className="flex min-w-0 items-center gap-2">
              <Image
                src="/images/logo-192.png"
                alt=""
                width={36}
                height={36}
                className="rounded-xl"
              />
              <span className="display truncate text-lg leading-none">BZ Family</span>
            </Link>
          )}
        </div>
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-encre/15 px-3 py-1.5 text-xs font-semibold text-encre/70"
        >
          Site <ExternalLink className="h-3 w-3" aria-hidden />
        </Link>
      </div>
      {title && !backHref ? (
        <div className="border-t border-encre/5 px-4 pb-3">
          <h1 className="text-xl font-bold">{title}</h1>
        </div>
      ) : null}
    </header>
  );
}