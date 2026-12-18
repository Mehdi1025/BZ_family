"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { MARK_D, MARK_VB } from "@/components/shared/Brand";
import type { ConfirmedDonation } from "@/lib/donations/confirm";
import { tierFor } from "@/lib/content/impact";
import { siteConfig } from "@/lib/site";
import { formatDate, formatEuros } from "@/lib/utils";

const W = 1200;
const H = 1500;

/** Certificat d'impact numéroté, généré dans le navigateur (PNG partageable). */
export function ImpactCertificate({ donation }: { donation: ConfirmedDonation }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const number = String(donation.n).padStart(4, "0");

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    let cancelled = false;
    (async () => {
      await document.fonts.ready;
      if (cancelled) return;
      const probe = document.createElement("span");
      probe.className = "display";
      document.body.appendChild(probe);
      const display = getComputedStyle(probe).fontFamily;
      probe.className = "serif-accent";
      const serif = getComputedStyle(probe).fontFamily;
      probe.className = "";
      const sans = getComputedStyle(document.body).fontFamily;
      probe.remove();

      const ctx = cv.getContext("2d");
      if (!ctx) return;
      cv.width = W;
      cv.height = H;
      ctx.fillStyle = "#0d0c0a";
      ctx.fillRect(0, 0, W, H);

      // Main BZ en filigrane
      const [, , vw, vh] = MARK_VB.split(" ").map(Number);
      ctx.save();
      const s = 900 / vw;
      ctx.translate(W - 900 * 0.78, H - vh * s * 0.82);
      ctx.scale(s, s);
      ctx.fillStyle = "rgba(255,79,26,0.16)";
      ctx.fill(new Path2D(MARK_D), "evenodd");
      ctx.restore();

      ctx.fillStyle = "#f2ede3";
      ctx.font = `600 26px ${sans}`;
      ctx.fillText("CERTIFICAT D'IMPACT · BZ FAMILY", 90, 120);
      ctx.fillStyle = "#ff4f1a";
      ctx.font = `800 220px ${display}`;
      ctx.fillText(`N° ${number}`, 82, 360);

      ctx.fillStyle = "#f2ede3";
      ctx.font = `italic 64px ${serif}`;
      ctx.fillText(donation.name ? `Merci ${donation.name}` : "Merci, donateur anonyme", 90, 480);

      ctx.font = `800 150px ${display}`;
      ctx.fillText(`${formatEuros(donation.amount, donation.amount % 1 ? 2 : 0)}${donation.recurring ? " / MOIS" : ""}`, 90, 680);

      const tier = tierFor(donation.recurring ? donation.amount * 12 : donation.amount);
      ctx.font = `500 38px ${sans}`;
      ctx.fillStyle = "rgba(242,237,227,0.75)";
      wrap(ctx, `Affecté à : ${donation.project}`, 90, 780, 1000, 50);
      wrap(ctx, `Soit : ${tier.title} ${tier.detail}`, 90, 860, 1000, 50);

      ctx.fillStyle = "rgba(242,237,227,0.5)";
      ctx.font = `500 30px ${sans}`;
      ctx.fillText(`${formatDate(donation.date)} · ${siteConfig.neighborhood}, ${siteConfig.city}`, 90, H - 150);
      ctx.fillText(siteConfig.url.replace(/^https?:\/\//, ""), 90, H - 100);

      if (!cancelled) setUrl(cv.toDataURL("image/png"));
    })();
    return () => {
      cancelled = true;
    };
  }, [donation, number]);

  const share = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${siteConfig.url}/faire-un-don`)}`;

  return (
    <section className="container-bz pb-20">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <canvas
            ref={canvas}
            className="aspect-[4/5] w-full rounded-[24px] bg-encre shadow-lift"
            role="img"
            aria-label={`Certificat d'impact numéro ${number}`}
          />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <h2 className="display text-display-sm">Ton certificat d&apos;impact</h2>
          <p className="mt-4 text-lg text-encre/65">
            Numéroté dans le registre de la family. Télécharge-le et partage-le : c&apos;est la meilleure façon
            d&apos;embarquer d&apos;autres personnes (et, pour une entreprise, une preuve d&apos;engagement RSE).
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={url ?? undefined}
              download={`certificat-bz-family-${number}.png`}
              aria-disabled={!url}
              className="inline-flex h-14 items-center gap-2 rounded-full bg-encre px-7 font-bold text-papier aria-disabled:pointer-events-none aria-disabled:opacity-50"
            >
              <Download className="h-5 w-5" /> Télécharger
            </a>
            <a
              href={share}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-14 items-center gap-2 rounded-full border border-encre/20 px-7 font-semibold"
            >
              <Share2 className="h-5 w-5" /> Partager sur LinkedIn
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}
