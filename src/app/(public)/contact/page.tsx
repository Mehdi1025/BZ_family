import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHero } from "@/components/shared/PageHero";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Écrire à BZ Family : question, partenariat, bénévolat, presse.",
  alternates: { canonical: "/contact" },
};

type Props = { searchParams: Promise<{ sujet?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const { sujet } = await searchParams;
  return (
    <>
      <PageHero
        kicker="Contact"
        title="Parlons-en."
        intro="Une question, une idée, une envie de nous rejoindre ou de nous soutenir ? On répond à tous les messages."
      />
      <section className="container-bz pb-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <aside className="space-y-8 lg:col-span-4">
            <Item icon={<Mail className="h-5 w-5" />} label="E-mail">
              <a href={`mailto:${siteConfig.email}`} className="link-underline">{siteConfig.email}</a>
            </Item>
            <Item icon={<MapPin className="h-5 w-5" />} label="Où">
              {siteConfig.address}
            </Item>
            <Item icon={<ArrowUpRight className="h-5 w-5" />} label="Réseaux">
              <span className="flex flex-col gap-1">
                {Object.values(siteConfig.social).map((s) => (
                  <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="link-underline self-start">
                    {s.url.includes("instagram") ? "Instagram" : "Snapchat"} {s.handle}
                  </a>
                ))}
              </span>
            </Item>
          </aside>
          <div className="rounded-[28px] border border-encre/10 bg-card p-6 sm:p-10 lg:col-span-7 lg:col-start-6">
            <ContactForm defaultSubject={sujet?.slice(0, 120) ?? ""} />
          </div>
        </div>
      </section>
    </>
  );
}

function Item({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-encre/15 pt-5">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">
        {icon} {label}
      </p>
      <div className="mt-2 text-lg font-medium">{children}</div>
    </div>
  );
}
