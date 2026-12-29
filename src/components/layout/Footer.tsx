import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/shared/Brand";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { HelloAssoDonButtonBar } from "@/components/helloasso/HelloAssoDonButtonBar";
import { Magnetic } from "@/components/motion/Magnetic";
import { navLinks, siteConfig } from "@/lib/site";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { Counter } from "@/components/motion/Counter";

const engage = [
  { href: "/app/install", label: "App mobile" },
  { href: "/devenir-benevole", label: "Devenir bénévole" },
  { href: "/faire-un-don", label: "Faire un don" },
  { href: "/partenaires#mecenat", label: "Dossier mécénat" },
  { href: "/contact", label: "Nous écrire" },
];

const legal = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/politique-confidentialite", label: "Confidentialité" },
];

export function Footer() {
  const { legal: l } = siteConfig;
  return (
    <footer className="relative overflow-hidden bg-encre text-papier">
      <div className="container-bz pt-24 lg:pt-32">
        {/* CTA */}
        <div className="flex flex-col gap-10 border-b border-papier/10 pb-16 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="display max-w-4xl text-[clamp(3rem,8vw,7.5rem)]">
            Le quartier, <span className="serif-accent text-signal-light">c&apos;est nous</span>.
            <br />
            Rejoins la family.
          </h2>
          <div className="flex w-full max-w-md flex-col gap-4 sm:max-w-lg">
            <HelloAssoDonButtonBar className="max-w-full" />
            <div className="flex flex-wrap gap-3">
              <Magnetic>
                <DonateButton className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-papier/25 px-6 text-sm font-semibold text-papier transition-colors hover:bg-papier hover:text-encre">
                  Page don complète <ArrowUpRight className="h-4 w-4" />
                </DonateButton>
              </Magnetic>
              <Link
                href="/devenir-benevole"
                className="inline-flex h-12 items-center rounded-full border border-papier/25 px-6 text-sm font-semibold transition-colors hover:bg-papier hover:text-encre"
              >
                Devenir bénévole
              </Link>
            </div>
          </div>
        </div>

        {/* Communauté + lettre */}
        <div className="grid gap-10 border-b border-papier/10 py-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="display text-[clamp(4.5rem,12vw,11rem)] leading-[0.8] text-signal-light">
              <Counter value={5000} suffix="+" />
            </p>
            <p className="mt-3 text-lg text-papier/65">personnes touchées par la family. Et ça continue.</p>
          </div>
          <div className="lg:col-span-5">
            <NewsletterForm />
          </div>
        </div>

        {/* Liens */}
        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="max-w-sm text-pretty text-[15px] leading-relaxed text-papier/65">
              {l.form} créée par et pour les habitants de {siteConfig.neighborhood}, à {siteConfig.city}.
              Aide aux devoirs, jeunesse, ateliers de français, colis alimentaires et sport.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {Object.values(siteConfig.social).map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-papier/20 px-4 text-sm transition-colors hover:border-papier hover:bg-papier hover:text-encre"
                >
                  {s.url.includes("instagram") ? "Instagram" : "Snapchat"} {s.handle}
                </a>
              ))}
            </div>
          </div>

          <FooterCol title="Le site" links={navLinks} />
          <FooterCol title="S'engager" links={engage} />

          <div className="lg:col-span-3">
            <h3 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-papier/40">Contact</h3>
            <ul className="space-y-3 text-[15px] text-papier/75">
              <li>{siteConfig.address}</li>
              <li>
                <a href={`mailto:${siteConfig.email}`} className="link-underline hover:text-papier">
                  {siteConfig.email}
                </a>
              </li>
              {siteConfig.phone && (
                <li>
                  <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className="link-underline hover:text-papier">
                    {siteConfig.phone}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Wordmark géant */}
      <div aria-hidden className="relative select-none">
        <div className="container-bz flex items-end justify-between gap-6">
          <p className="display whitespace-nowrap text-[23.5vw] leading-[0.74] text-papier lg:text-[21vw]">
            BZ Family
          </p>
          <BrandMark className="mb-[2vw] hidden h-[14vw] w-auto shrink-0 text-signal-light lg:block" title="" />
        </div>
      </div>

      <div className="container-bz flex flex-col gap-4 border-t border-papier/10 py-6 text-xs text-papier/45 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} BZ Family · {l.form}
          {l.rna ? ` · RNA ${l.rna}` : ""}
          {l.siret ? ` · SIRET ${l.siret}` : ""}
        </p>
        <div className="flex gap-6">
          {legal.map((link) => (
            <Link key={link.href} href={link.href} className="transition-colors hover:text-papier">
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <div className="lg:col-span-2">
      <h3 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-papier/40">{title}</h3>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="link-underline text-[15px] text-papier/75 transition-colors hover:text-papier">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
