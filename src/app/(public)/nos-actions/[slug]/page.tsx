import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { HelloAssoDonLightCard } from "@/components/helloasso/HelloAssoDonLightCard";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { Magnetic } from "@/components/motion/Magnetic";
import { LineReveal } from "@/components/motion/LineReveal";
import { CtaBand } from "@/components/shared/CtaBand";
import { getAction, getActions } from "@/lib/content/queries";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const actions = await getActions();
  return actions.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const action = await getAction(slug);
  if (!action) return { title: "Action introuvable" };
  return {
    title: action.title,
    description: action.summary,
    alternates: { canonical: `/nos-actions/${slug}` },
    openGraph: { images: [action.imageUrl] },
  };
}

export default async function ActionPage({ params }: Props) {
  const { slug } = await params;
  const [action, all] = await Promise.all([getAction(slug), getActions()]);
  if (!action) notFound();
  const others = all.filter((a) => a.slug !== slug).slice(0, 3);
  const [lead, ...rest] = action.paragraphs;

  return (
    <>
      <section className="container-bz pb-12 pt-32 lg:pt-40">
        <Link href="/nos-actions" className="inline-flex items-center gap-2 text-sm font-semibold text-encre/60 hover:text-encre">
          <ArrowLeft className="h-4 w-4" /> Toutes les actions
        </Link>
        <p className="kicker mt-10">{action.label}</p>
        <LineReveal as="h1" immediate className="display mt-6 text-display-lg" lines={action.title.split(" ").length > 2 ? [action.title.split(" ").slice(0, 2).join(" "), action.title.split(" ").slice(2).join(" ")] : [action.title]} />
      </section>

      <div className="container-bz">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[28px] lg:aspect-[21/9]">
          <Image src={action.imageUrl} alt={action.title} fill preload sizes="100vw" className="object-cover" />
        </div>
      </div>

      <section className="section-padding">
        <div className="container-bz grid gap-14 lg:grid-cols-12">
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-[24px] bg-encre p-7 text-papier lg:sticky lg:top-28">
              {action.metric && (
                <>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-papier/50">En bref</p>
                  <p className="display mt-2 text-4xl">{action.metric}</p>
                </>
              )}
              {action.schedule && <p className="mt-3 text-papier/70">{action.schedule}</p>}
              <div className="mt-8 flex flex-col gap-3">
                <Magnetic className="w-full">
                  <DonateButton cursorLabel="Financer" className="flex h-14 w-full items-center justify-center rounded-full bg-signal font-bold text-white transition-colors hover:bg-papier hover:text-encre">
                    Financer cette action
                  </DonateButton>
                </Magnetic>
                <Link href="/devenir-benevole" className="flex h-14 items-center justify-center rounded-full border border-papier/25 font-semibold transition-colors hover:bg-papier hover:text-encre">
                  Donner de son temps
                </Link>
              </div>
            </div>
            <HelloAssoDonLightCard title="Soutenir cette action" />
          </aside>
          <div className="prose-bz lg:col-span-7 lg:col-start-6">
            {lead && <p className="lead">{lead}</p>}
            {rest.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="container-bz pb-10">
          <p className="kicker">Les autres actions</p>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/nos-actions/${o.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[20px]">
                    <Image src={o.imageUrl} alt={o.title} fill sizes="33vw" className="photo object-cover group-hover:scale-105" />
                  </div>
                  <p className="display mt-4 flex items-center justify-between text-3xl">
                    {o.title} <ArrowUpRight className="h-6 w-6 transition-transform group-hover:rotate-45" />
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <CtaBand />
    </>
  );
}
