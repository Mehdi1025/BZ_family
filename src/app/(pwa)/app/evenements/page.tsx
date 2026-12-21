import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getEvents, splitEvents } from "@/lib/content/queries";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Agenda",
};

export default async function PwaEventsPage() {
  const { upcoming, past } = splitEvents(await getEvents());

  return (
    <div className="space-y-10 pb-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">Agenda</p>
        <h2 className="display mt-2 text-4xl">On se voit bientôt ?</h2>
      </div>

      <section>
        <h3 className="text-sm font-bold">À venir</h3>
        <ul className="mt-4 space-y-3">
          {upcoming.length === 0 ? (
            <li className="rounded-2xl border border-dashed border-encre/20 p-6 text-sm text-encre/60">
              Aucun événement programmé. Reviens plus tard ou consulte le site complet.
            </li>
          ) : (
            upcoming.map((ev) => (
              <li key={ev.id}>
                <Link
                  href={`/app/evenements/${ev.slug}`}
                  className="block overflow-hidden rounded-2xl border border-encre/10"
                >
                  <div className="relative aspect-[16/9] w-full">
                    <Image src={ev.imageUrl} alt="" fill sizes="100vw" className="object-cover" />
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-semibold text-encre/50">
                      {formatDate(ev.date)} · {ev.time}
                    </p>
                    <p className="mt-1 text-xl font-bold">{ev.title}</p>
                    <p className="mt-1 text-sm text-encre/65">{ev.location}</p>
                  </div>
                </Link>
              </li>
            ))
          )}
        </ul>
      </section>

      {past.length > 0 ? (
        <section>
          <h3 className="text-sm font-bold text-encre/70">Passés</h3>
          <ul className="mt-4 space-y-2">
            {past.slice(0, 6).map((ev) => (
              <li key={ev.id}>
                <Link
                  href={`/app/evenements/${ev.slug}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-encre/10 px-4 py-3 text-sm"
                >
                  <span className="font-semibold">{ev.title}</span>
                  <span className="shrink-0 text-encre/50">{formatDate(ev.date)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}