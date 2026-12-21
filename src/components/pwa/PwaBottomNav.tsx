"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Heart, Home, Newspaper, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/app", label: "Accueil", icon: Home, exact: true },
  { href: "/app/evenements", label: "Agenda", icon: CalendarDays },
  { href: "/app/actualites", label: "Actus", icon: Newspaper },
  { href: "/app/don", label: "Don", icon: Heart },
  { href: "/app/benevole", label: "Bénévole", icon: Users },
] as const;

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href || pathname === `${href}/`;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PwaBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-encre/10 bg-papier/95 backdrop-blur-md"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      aria-label="Navigation principale"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-between px-1 pt-1">
        {tabs.map((tab) => {
          const active = isActive(pathname, tab.href, "exact" in tab ? tab.exact : false);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                className={cn(
                  "flex min-h-[3.25rem] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-semibold uppercase tracking-wide transition-colors",
                  active ? "text-signal-deep" : "text-encre/50 hover:text-encre",
                )}
              >
                <tab.icon className={cn("h-5 w-5", active && "stroke-[2.5]")} aria-hidden />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}