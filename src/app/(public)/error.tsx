"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function PublicError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-bz flex min-h-[70svh] flex-col justify-center pb-20 pt-32">
      <p className="kicker">Oups</p>
      <h1 className="display mt-6 text-display-md">
        Petit souci technique. <span className="serif-accent text-signal-deep">On s&apos;en occupe.</span>
      </h1>
      <div className="mt-10 flex flex-wrap gap-3">
        <button onClick={reset} className="inline-flex h-14 items-center rounded-full bg-encre px-7 font-bold text-papier">
          Réessayer
        </button>
        <Link href="/" className="inline-flex h-14 items-center rounded-full border border-encre/20 px-7 font-semibold">
          Accueil
        </Link>
      </div>
    </section>
  );
}
