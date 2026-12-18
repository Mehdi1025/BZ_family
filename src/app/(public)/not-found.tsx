import Link from "next/link";
import { BrandMark } from "@/components/shared/Brand";

export default function NotFound() {
  return (
    <section className="container-bz flex min-h-[80svh] flex-col justify-center pb-20 pt-32">
      <BrandMark className="h-20 w-auto self-start text-signal" />
      <p className="display mt-10 text-[clamp(6rem,24vw,22rem)] leading-[0.8]">404</p>
      <p className="display mt-4 text-[clamp(2rem,5vw,4.5rem)]">
        Cette page s&apos;est perdue <span className="serif-accent text-signal-deep">dans le quartier.</span>
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="inline-flex h-14 items-center rounded-full bg-encre px-7 font-bold text-papier">
          Retour à l&apos;accueil
        </Link>
        <Link href="/contact" className="inline-flex h-14 items-center rounded-full border border-encre/20 px-7 font-semibold">
          Nous écrire
        </Link>
      </div>
    </section>
  );
}
