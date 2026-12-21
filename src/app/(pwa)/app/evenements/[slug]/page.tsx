import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, CalendarPlus, Clock, MapPin, Users } from "lucide-react";
import { EventRegisterForm } from "@/components/forms/EventRegisterForm";
import { getEvent, getEvents } from "@/lib/content/queries";
import type { EventItem } from "@/lib/content/types";
import { buildEventIcs } from "@/lib/events/ics";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getEvents()).map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const ev = await getEvent(slug);
  if (!ev) return { title: "Événement" };
  return { title: ev.title };
}

function spotsLabel(ev: EventItem) {
  if (ev.capacity === null) return "Entrée libre";
  const left = Math.max(0, ev.capacity - ev.registeredCount);
  if (left === 0) return "Complet";
  return `${left} place${left > 1 ? "s" : ""} sur ${ev.capacity}`;
}

export default async function PwaEventPage({ params }: Props) {
  const { slug } = await params;
  const ev = await getEvent(slug);
  if (!ev) notFound();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isPast = new Date(ev.date) < today;
  const spotsLeft =
    ev.capacity !== null ? Math.max(0, ev.capacity - ev.registeredCount) : null;

  return (
    <article className="space-y-6 pb-4">
      <Link href="/app/evenements" className="text-sm font-semibold text-encre/60">
        ← Agenda
      </Link>

      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">
          {formatDate(ev.date)}
          {isPast ? " · Terminé" : ""}
        </p>
        <h1 className="display mt-2 text-4xl leading-tight">{ev.title}</h1>
      </header>

      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
        <Image src={ev.imageUrl} alt="" fill sizes="100vw" className="object-cover" priority />
      </div>

      <p className="text-lg font-medium leading-snug text-encre/85">{ev.description}</p>

      <dl className="grid gap-4 rounded-2xl border border-encre/10 p-4">
        <Info icon={<Clock className="h-4 w-4" />} label="Horaire" value={ev.time} />
        <Info icon={<MapPin className="h-4 w-4" />} label="Lieu" value={ev.location} />
        <Info icon={<Users className="h-4 w-4" />} label="Places" value={spotsLabel(ev)} />
      </dl>

      <a
        href={buildEventIcs(ev)}
        download={`${ev.slug}.ics`}
        className="inline-flex items-center gap-2 text-sm font-semibold text-signal-deep"
      >
        <CalendarPlus className="h-4 w-4" /> Ajouter à mon agenda
      </a>

      <section className="rounded-2xl border border-encre/10 bg-card p-5">
        <h2 className="text-lg font-bold">{isPast ? "Événement passé" : "S'inscrire"}</h2>
        <div className="mt-4">
          {isPast ? (
            <p className="text-sm text-encre/65">
              Rendez-vous sur l&apos;agenda pour les prochains événements.
            </p>
          ) : ev.registration.type === "form" ? (
            spotsLeft === 0 ? (
              <p className="text-sm text-encre/65">Complet — écris-nous pour la liste d&apos;attente.</p>
            ) : (
              <EventRegisterForm eventId={ev.id} eventTitle={ev.title} />
            )
          ) : ev.registration.type === "link" ? (
            <a
              href={ev.registration.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-encre text-sm font-bold text-papier"
            >
              {ev.registration.label} <ArrowUpRight className="h-4 w-4" />
            </a>
          ) : (
            <p className="font-semibold text-signal-deep">{ev.registration.label}</p>
          )}
        </div>
      </section>
    </article>
  );
}

function Info({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-encre/50">
        {icon} {label}
      </dt>
      <dd className="text-sm font-semibold">{value}</dd>
    </div>
  );
}