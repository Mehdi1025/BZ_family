import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { getGallery } from "@/lib/content/queries";
import { GalleryClient } from "./GalleryClient";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Galerie",
  description: "Les moments forts de BZ Family en images.",
  alternates: { canonical: "/galerie" },
};

export default async function GalleryPage() {
  const items = await getGallery();
  return (
    <>
      <PageHero kicker="Galerie" title="Le quartier" accent="en images." />
      <GalleryClient items={items} />
    </>
  );
}
