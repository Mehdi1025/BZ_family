import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Heart, Newspaper, Users } from "lucide-react";
import { getArticles, getEvents, splitEvents } from "@/lib/content/queries";
import { PwaAppInstallCard } from "@/components/pwa/PwaAppInstallCard";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Accueil",
};

const shortcuts = [
  {
    href: "/app/evenements",
    title: "Agenda",
    text: "Prochains rendez-vous du quartier",
    icon: CalendarDays,
  },
  {
    href: "/app/actualites",
    title: "Actualités",
    text: "Nouvelles de l'association",
    icon: Newspaper,
  },
  {
    href: "/app/don",
    title: "Faire un don",
    text: "Soutenir nos actions sur le terrain",
    icon: Heart,
  },
  {
    href: "/app/benevole",
    title: "Devenir bénévole",
    text: "Rejoindre l'équipe BZ Family",
    icon: Users,
  },
] as const;

export default async function PwaHomePage() {
  const events = splitEvents(await getEvents()).upcoming.slice(0, 3);
  const articles = (await getArticles()).slice(0, 3);

  return (
    <div className="space-y-10 pb-4">
      <PwaAppInstallCard />
      <section className="rounded-[24px] bg-encre p-6 text-papier">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-papier/60">
          Mini-app BZ Family
        </p>
        <h2 className="display mt-3 text-4xl leading-tight">
          L&apos;essentiel <span className="serif-accent text-signal-light">du quartier</span>
        </h2>
        <p className="mt-3 text-sm text-papier/75">
          Installe cette page sur ton écran d&apos;accueil pour accéder vite aux événements,
          actus, dons et bénévolat.
        </p>
        <Link
          href="/app/install"
          className="mt-4 inline-flex h-11 items-center rounded-full bg-signal px-5 text-sm font-bold text-white"
        >
          Guide d&apos;installation
        </Link>
      </section>

      <section>
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">
          Accès rapides
        </h2>
        <ul className="mt-4 grid gap-3">
          {shortcuts.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="flex items-center gap-4 rounded-2xl border border-encre/10 bg-card p-4 transition-colors hover:border-encre/25"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-encre text-papier">
                  <item.icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{item.title}</span>
                  <span className="block text-sm text-encre/60">{item.text}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-encre/40" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <div className="flex items-end justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">
            Prochains événements
          </h2>
          <Link href="/app/evenements" className="text-sm font-semibold text-signal-deep">
            Tout voir
          </Link>
        </div>
        <ul className="mt-4 space-y-3">
          {events.length === 0 ? (
            <li className="rounded-2xl border border-dashed border-encre/20 p-6 text-sm text-encre/60">
              Aucun événement à venir pour le moment.
            </li>
          ) : (
            events.map((ev) => (
              <li key={ev.id}>
                <Link
                  href={`/app/evenements/${ev.slug}`}
                  className="flex gap-3 rounded-2xl border border-encre/10 p-3"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                    <Image src={ev.imageUrl} alt="" fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-encre/50">{formatDate(ev.date)}</p>
                    <p className="font-bold leading-snug">{ev.title}</p>
                    <p className="text-sm text-encre/60">{ev.location}</p>
                  </div>
                </Link>
              </li>
            ))
          )}
        </ul>
      </section>

      <section>
        <div className="flex items-end justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">
            Dernières actus
          </h2>
          <Link href="/app/actualites" className="text-sm font-semibold text-signal-deep">
            Tout voir
          </Link>
        </div>
        <ul className="mt-4 space-y-3">
          {articles.length === 0 ? (
            <li className="rounded-2xl border border-dashed border-encre/20 p-6 text-sm text-encre/60">
              Pas encore d&apos;article publié.
            </li>
          ) : (
            articles.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/app/actualites/${a.slug}`}
                  className="block rounded-2xl border border-encre/10 p-4"
                >
                  <p className="text-xs font-semibold text-encre/50">
                    {a.category} · {formatDate(a.publishedAt)}
                  </p>
                  <p className="mt-1 font-bold leading-snug">{a.title}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-encre/65">{a.excerpt}</p>
                </Link>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}