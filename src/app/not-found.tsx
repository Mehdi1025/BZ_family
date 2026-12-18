import type { Metadata } from "next";
import PublicLayout from "./(public)/layout";
import NotFoundContent from "./(public)/not-found";

export const metadata: Metadata = { title: "Page introuvable", robots: { index: false } };

/** 404 global : même habillage que le site public. */
export default function GlobalNotFound() {
  return (
    <PublicLayout>
      <NotFoundContent />
    </PublicLayout>
  );
}
