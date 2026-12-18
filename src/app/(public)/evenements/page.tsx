import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { CtaBand } from "@/components/shared/CtaBand";
import { Agenda } from "@/components/home/Agenda";
import { ProofTimeline } from "@/components/home/ProofTimeline";
import { getEvents, splitEvents } from "@/lib/content/queries";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Agenda",
  description: "Tournois, soirées, ateliers : les prochains rendez-vous de BZ Family à Mulhouse.",
  alternates: { canonical: "/evenements" },
};

export default async function EventsPage() {
  const { upcoming, past } = splitEvents(await getEvents());
  return (
    <>
      <PageHero
        kicker="Agenda"
        title="On se voit"
        accent="bientôt ?"
        intro="Tournois, soirées en famille, rencontres : tous les rendez-vous de la family, ouverts au quartier."
      />
      <div className="-mt-20 lg:-mt-28">
        <Agenda events={upcoming} />
      </div>

      {past.length > 0 && (
        <section className="container-bz pb-24">
          <p className="kicker">Déjà passés</p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {past.map((e) => (
              <li key={e.id}>
                <Link href={`/evenements/${e.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[18px]">
                    <Image src={e.imageUrl} alt={e.title} fill sizes="25vw" className="photo object-cover group-hover:scale-105" />
                  </div>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">{formatDate(e.date)}</p>
                  <p className="display mt-1 text-2xl">{e.title}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ProofTimeline />
      <CtaBand title="Une idée d'événement ?" accent="On t'écoute." />
    </>
  );
}
