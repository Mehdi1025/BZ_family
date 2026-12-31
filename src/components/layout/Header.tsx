"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { DonateButton } from "@/components/experience/DonationDrawer";
import { getLenis } from "@/components/experience/SmoothScroll";
import { Magnetic } from "@/components/motion/Magnetic";
import { navLinks, siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const EASE = [0.76, 0, 0.24, 1] as const;

export function Header() {
  const pathname = usePathname();
  // Le menu se referme tout seul quand la page change.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 240 && y > prev && !menuOpen);
  });

  useEffect(() => {
    const lenis = getLenis();
    if (menuOpen) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuPath(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <motion.header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
          scrolled && !menuOpen
            ? "border-b border-encre/10 bg-papier/80 backdrop-blur-xl"
            : "border-b border-transparent"
        )}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <div className="container-bz flex h-[72px] items-center justify-between gap-6 lg:h-20">
          <Logo href="/" variant={menuOpen ? "light" : "dark"} size="sm" showWordmark />

          <nav aria-label="Navigation principale" className="hidden items-center gap-1 xl:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "relative px-3 py-2 text-[13px] font-semibold uppercase tracking-[0.14em] transition-colors",
                  isActive(link.href) ? "text-encre" : "text-encre/55 hover:text-encre"
                )}
              >
                {link.label}
                {isActive(link.href) && (
                  <motion.span
                    layoutId="nav-dot"
                    className="absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-signal"
                  />
                )}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/devenir-benevole"
              className={cn(
                "hidden h-11 items-center justify-center rounded-full border px-5 text-sm font-semibold leading-none transition-colors md:inline-flex",
                menuOpen
                  ? "border-papier/25 text-papier hover:bg-papier hover:text-encre"
                  : "border-encre/15 text-encre hover:bg-encre hover:text-papier"
              )}
            >
              Bénévole
            </Link>
            <Magnetic strength={0.25} className="inline-flex shrink-0 items-center self-center">
              <DonateButton
                trackSource="header"
                className={cn(
                  "inline-flex h-11 min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-signal px-4 text-sm font-bold leading-none text-white shadow-[0_8px_20px_-10px_rgba(37,99,235,0.85)] transition-colors hover:bg-encre hover:text-papier sm:px-5",
                  menuOpen && "bg-papier text-encre shadow-none hover:bg-signal hover:text-white"
                )}
              >
                <span className="sm:hidden">Don</span>
                <span className="hidden sm:inline">Faire un don</span>
              </DonateButton>
            </Magnetic>
            <button
              type="button"
              onClick={() => setMenuPath(menuOpen ? null : pathname)}
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
              aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              className={cn(
                "relative flex h-11 w-11 items-center justify-center rounded-full border transition-colors xl:hidden",
                menuOpen ? "border-papier/25 text-papier" : "border-encre/15 text-encre"
              )}
            >
              <span className="sr-only">Menu</span>
              <span
                className={cn(
                  "absolute h-[1.5px] w-4 bg-current transition-transform duration-500",
                  menuOpen ? "rotate-45" : "-translate-y-[3px]"
                )}
              />
              <span
                className={cn(
                  "absolute h-[1.5px] w-4 bg-current transition-transform duration-500",
                  menuOpen ? "-rotate-45" : "translate-y-[3px]"
                )}
              />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="menu-mobile"
            data-lenis-prevent
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-encre pt-24 text-papier xl:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <nav aria-label="Menu mobile" className="container-bz flex flex-1 flex-col">
              {[{ href: "/", label: "Accueil" }, ...navLinks, { href: "/devenir-benevole", label: "Bénévolat" }].map(
                (link, i) => (
                  <div key={link.href} className="overflow-hidden border-b border-papier/10">
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.8, delay: 0.15 + i * 0.045, ease: EASE }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setMenuPath(null)}
                        className="group flex items-baseline justify-between py-3"
                      >
                        <span className="display text-[clamp(2.6rem,11vw,5rem)] transition-colors group-hover:text-signal">
                          {link.label}
                        </span>
                        <span className="text-xs tabular-nums text-papier/40">0{i + 1}</span>
                      </Link>
                    </motion.div>
                  </div>
                )
              )}
            </nav>
            <div className="container-bz flex flex-wrap items-center justify-between gap-4 py-8 text-sm text-papier/60">
              <span>
                {siteConfig.neighborhood} · {siteConfig.city}
              </span>
              <a
                href={siteConfig.social.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-papier"
              >
                Instagram {siteConfig.social.instagram.handle} <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
