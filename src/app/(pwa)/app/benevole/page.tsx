import type { Metadata } from "next";
import { VolunteerForm } from "@/components/forms/VolunteerForm";

export const metadata: Metadata = {
  title: "Devenir bénévole",
};

const ROLES = [
  "Aide aux devoirs",
  "Ateliers et lien social",
  "Colis alimentaires",
  "Événements et sport",
  "Compétences pro (com', juridique…)",
];

export default function PwaVolunteerPage() {
  return (
    <div className="space-y-8 pb-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-encre/50">Bénévolat</p>
        <h2 className="display mt-2 text-4xl">
          Un peu de temps, <span className="serif-accent text-signal-deep">beaucoup d&apos;impact</span>
        </h2>
        <p className="mt-3 text-sm text-encre/70">
          Pas besoin d&apos;être expert : choisis ce que tu fais et quand. On te recontacte rapidement.
        </p>
      </div>

      <ul className="flex flex-wrap gap-2">
        {ROLES.map((role) => (
          <li
            key={role}
            className="rounded-full border border-encre/15 px-3 py-1.5 text-xs font-semibold text-encre/75"
          >
            {role}
          </li>
        ))}
      </ul>

      <section className="rounded-2xl border border-encre/10 bg-card p-4 sm:p-6">
        <h3 className="font-bold">Candidature</h3>
        <div className="mt-4">
          <VolunteerForm />
        </div>
      </section>
    </div>
  );
}