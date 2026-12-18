import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { Magnetic } from "@/components/motion/Magnetic";

export function CtaBand({ title = "On a besoin de toi.", accent = "Vraiment." }: { title?: string; accent?: string }) {
  return (
    <section className="section-padding">
      <div className="container-bz">
        <div className="flex flex-col gap-10 rounded-[32px] bg-signal p-8 sm:p-12 lg:flex-row lg:items-end lg:justify-between lg:p-16">
          <h2 className="display text-display-md">
            {title}
            <br />
            <span className="serif-accent">{accent}</span>
          </h2>
          <div className="flex flex-wrap gap-3">
            <Magnetic>
              <DonateButton className="inline-flex h-16 items-center gap-2 rounded-full bg-encre px-8 font-bold text-papier transition-colors hover:bg-papier hover:text-encre">
                Faire un don <ArrowUpRight className="h-5 w-5" />
              </DonateButton>
            </Magnetic>
            <Link
              href="/devenir-benevole"
              className="inline-flex h-16 items-center rounded-full border border-encre/30 px-8 font-semibold transition-colors hover:bg-encre hover:text-papier"
            >
              Devenir bénévole
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
