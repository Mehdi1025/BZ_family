"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { LineReveal } from "@/components/motion/LineReveal";

const SCENES = [
  { src: "/images/gallery/9.jpg", label: "Les bénévoles", note: "Personne n'est payé pour être là." },
  { src: "/images/events/cuisine.jpg", label: "La préparation", note: "Trier, préparer, emballer." },
  { src: "/images/gallery/6.jpg", label: "Les réunions", note: "On décide ensemble, on rend des comptes." },
  { src: "/images/gallery/3.jpg", label: "La logistique", note: "Transport, stockage, matériel." },
];

/** Bloc sombre : le curseur éclaire les coulisses du terrain comme une lampe torche. */
export function Spotlight() {
  const ref = useRef<HTMLDivElement>(null);
  const [touch, setTouch] = useState(false);

  return (
    <section className="bg-encre py-24 text-papier lg:py-32">
      <div className="container-bz">
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="kicker text-papier/70">Les coulisses</p>
            <LineReveal
              className="display mt-6 text-display-md"
              lines={["Où va vraiment", <span key="o" className="serif-accent text-signal">votre argent ?</span>]}
            />
          </div>
          <p className="max-w-md text-lg text-papier/60">
            {touch ? "Touchez l'image pour éclairer." : "Promenez la lampe sur l'image."} Ce qui ne se voit pas sur les
            affiches, c&apos;est ce qui fait tenir les actions.
          </p>
        </div>

        <div
          ref={ref}
          className="relative overflow-hidden rounded-[28px]"
          style={{ "--x": "50%", "--y": "45%", "--r": "190px" } as React.CSSProperties}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") setTouch(true);
            const r = ref.current?.getBoundingClientRect();
            if (!r || !ref.current) return;
            ref.current.style.setProperty("--x", `${e.clientX - r.left}px`);
            ref.current.style.setProperty("--y", `${e.clientY - r.top}px`);
          }}
          onPointerDown={(e) => e.pointerType !== "mouse" && setTouch(true)}
        >
          <Grid dim />
          <div
            aria-hidden
            className="absolute inset-0 motion-safe:transition-[mask-position]"
            style={{
              maskImage: "radial-gradient(circle var(--r) at var(--x) var(--y), #000 30%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(circle var(--r) at var(--x) var(--y), #000 30%, transparent 100%)",
            }}
          >
            <Grid />
          </div>
        </div>
      </div>
    </section>
  );
}

function Grid({ dim = false }: { dim?: boolean }) {
  return (
    <div className={`grid grid-cols-2 gap-1 ${dim ? "" : "absolute inset-0"}`}>
      {SCENES.map((s) => (
        <figure key={s.label} className="relative aspect-[4/3] overflow-hidden lg:aspect-[16/10]">
          <Image
            src={s.src}
            alt={dim ? s.label : ""}
            fill
            sizes="50vw"
            className={`object-cover ${dim ? "brightness-[0.18] grayscale" : ""}`}
          />
          <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
            <span className={`display block text-3xl sm:text-5xl ${dim ? "text-papier/25" : "text-papier"}`}>{s.label}</span>
            <span className={`mt-1 block text-sm ${dim ? "text-papier/20" : "text-papier/85"}`}>{s.note}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
