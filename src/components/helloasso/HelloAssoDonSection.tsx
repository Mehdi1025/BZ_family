import { HelloAssoWidget, type HelloAssoWidgetVariant } from "@/components/helloasso/HelloAssoWidget";
import { getHelloAssoWidgetUrls } from "@/lib/helloasso/widget-urls";

export function HelloAssoDonSection({
  variant = "full",
  id = "donner",
  showIntro = true,
  embedded = false,
}: {
  variant?: HelloAssoWidgetVariant;
  id?: string;
  showIntro?: boolean;
  /** Dans une grille (ex. colonne sur /faire-un-don), sans section pleine largeur. */
  embedded?: boolean;
}) {
  const urls = getHelloAssoWidgetUrls();
  const src = variant === "light" ? urls.light : variant === "button" ? urls.button : urls.full;

  const body = (
    <>
        {showIntro && variant !== "button" && (
          <header className="mx-auto mb-8 max-w-2xl text-center">
            <p className="kicker">Paiement HelloAsso</p>
            <h2 className="display mt-4 text-3xl">
              {variant === "light" ? "Don en quelques clics" : "Finalise ton don"}
            </h2>
            <p className="mt-3 text-encre/70">
              Le formulaire ci-dessous est hébergé par HelloAsso : montant, coordonnées et règlement s&apos;y
              font en toute sécurité.
            </p>
          </header>
        )}
        <div
          className={
            variant === "full"
              ? "overflow-hidden rounded-2xl border border-encre/10 bg-card"
              : undefined
          }
        >
          <HelloAssoWidget src={src} variant={variant} />
        </div>
        {showIntro && variant !== "button" && (
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Paiement sécurisé par HelloAsso · nous ne voyons pas vos coordonnées bancaires
          </p>
        )}
    </>
  );

  if (embedded) {
    return <div className="w-full">{body}</div>;
  }

  return (
    <section id={id} className="section-padding scroll-mt-28">
      <div className="container-bz">{body}</div>
    </section>
  );
}