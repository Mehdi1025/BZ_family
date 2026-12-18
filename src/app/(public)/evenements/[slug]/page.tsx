import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarPlus, Clock, MapPin, Users } from "lucide-react";
import { EventRegisterForm } from "@/components/forms/EventRegisterForm";
import { LineReveal } from "@/components/motion/LineReveal";
import { getEvent, getEvents } from "@/lib/content/queries";
import type { EventItem } from "@/lib/content/types";
import { siteConfig } from "@/lib/site";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getEvents()).map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const ev = await getEvent(slug);
  if (!ev) return { title: "Événement introuvable" };
  return {
    title: ev.title,
    description: `${formatDate(ev.date)} · ${ev.location} — ${ev.description}`,
    alternates: { canonical: `/evenements/${slug}` },
    openGraph: { images: [ev.imageUrl] },
  };
}

function ics(ev: EventItem) {
  const d = new Date(ev.date).toISOString().slice(0, 10).replace(/-/g, "");
  const next = new Date(new Date(ev.date).getTime() + 86400000).toISOString().slice(0, 10).replace(/-/g, "");
  const esc = (s: string) => s.replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BZ Family//FR",
    "BEGIN:VEVENT",
    `UID:${ev.id}@bzfamily`,
    `DTSTAMP:${d}T000000Z`,
    `DTSTART;VALUE=DATE:${d}`,
    `DTEND;VALUE=DATE:${next}`,
    `SUMMARY:${esc(ev.title)}`,
    `LOCATION:${esc(ev.location)}`,
    `DESCRIPTION:${esc(`${ev.time} — ${ev.description}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`;
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const ev = await getEvent(slug);
  if (!ev) notFound();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isPast = new Date(ev.date) < today;
  const spotsLeft = ev.capacity !== null ? Math.max(0, ev.capacity - ev.registeredCount) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: ev.title,
    startDate: ev.date,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: { "@type": "Place", name: ev.location, address: `${ev.location}, ${siteConfig.city}` },
    image: [`${siteConfig.url}${ev.imageUrl}`],
    description: ev.description,
    organizer: { "@type": "Organization", name: "BZ Family", url: siteConfig.url },
    ...(ev.free ? { isAccessibleForFree: true } : {}),
  };

  return (
    <>
      <section className="container-bz pb-10 pt-32 lg:pt-40">
        <Link href="/evenements" className="inline-flex items-center gap-2 text-sm font-semibold text-encre/60 hover:text-encre">
          <ArrowLeft className="h-4 w-4" /> Tout l&apos;agenda
        </Link>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <span className="kicker">{formatDate(ev.date)}</span>
          {ev.tag && <span className="rounded-full border border-encre/15 px-3 py-1 text-xs font-semibold">{ev.tag}</span>}
          {isPast && <span className="rounded-full bg-encre px-3 py-1 text-xs font-semibold text-papier">Terminé</span>}
        </div>
        <LineReveal as="h1" immediate className="display mt-6 text-display-lg" lines={[ev.title]} />
      </section>

      <div className="container-bz">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[28px] lg:aspect-[21/9]">
          <Image src={ev.imageUrl} alt={ev.title} fill preload sizes="100vw" className="object-cover" />
        </div>
      </div>

      <section className="section-padding">
        <div className="container-bz grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[clamp(1.35rem,2vw,1.7rem)] font-medium leading-snug">{ev.description}</p>
            {ev.details && (
              <ul className="mt-8 space-y-3 border-t border-encre/10 pt-8 text-lg text-encre/70">
                {ev.details.map((d) => (
                  <li key={d} className="flex gap-3">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-signal" />
                    {d}
                  </li>
                ))}
              </ul>
            )}
            <dl className="mt-10 grid gap-6 sm:grid-cols-3">
              <Info icon={<Clock className="h-5 w-5" />} label="Horaire" value={ev.time} />
              <Info icon={<MapPin className="h-5 w-5" />} label="Lieu" value={ev.location} />
              <Info
                icon={<Users className="h-5 w-5" />}
                label="Places"
                value={spotsLeft === null ? "Entrée libre" : spotsLeft > 0 ? `${spotsLeft} sur ${ev.capacity}` : "Complet"}
              />
            </dl>
            <a
              href={ics(ev)}
              download={`${ev.slug}.ics`}
              className="mt-8 inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline"
            >
              <CalendarPlus className="h-5 w-5" /> Ajouter à mon agenda
            </a>
          </div>

          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="rounded-[24px] border border-encre/10 bg-card p-7 lg:sticky lg:top-28">
              <h2 className="display text-4xl">{isPast ? "C'est passé" : "Participer"}</h2>
              <div className="mt-6">
                {isPast ? (
                  <p className="text-encre/65">Cet événement est terminé. Rendez-vous sur l&apos;agenda pour les prochains.</p>
                ) : ev.registration.type === "form" ? (
                  spotsLeft === 0 ? (
                    <p className="text-encre/65">C&apos;est complet. Écris-nous pour être sur liste d&apos;attente.</p>
                  ) : (
                    <EventRegisterForm eventId={ev.id} eventTitle={ev.title} />
                  )
                ) : ev.registration.type === "link" ? (
                  <a
                    href={ev.registration.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-encre px-6 font-bold text-papier transition-colors hover:bg-signal hover:text-white"
                  >
                    {ev.registration.label} <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : (
                  <p className="display text-3xl text-signal-deep">{ev.registration.label}</p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="border-t border-encre/15 pt-4">
      <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">
        {icon} {label}
      </dt>
      <dd className="mt-2 text-lg font-semibold">{value}</dd>
    </div>
  );
}
