import { HelloAssoWidget } from "@/components/helloasso/HelloAssoWidget";
import { getHelloAssoWidgetUrls } from "@/lib/helloasso/widget-urls";
import { cn } from "@/lib/utils";

/** Encart compact « intégration sur mesure » (?view=form). */
export function HelloAssoDonLightCard({
  title = "Faire un don",
  className,
}: {
  title?: string;
  className?: string;
}) {
  const { light } = getHelloAssoWidgetUrls();
  return (
    <div className={cn("rounded-[24px] border border-encre/10 bg-card p-4", className)}>
      <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-encre/50">
        {title}
      </p>
      <HelloAssoWidget src={light} variant="light" />
      <p className="mt-2 text-center text-[10px] text-muted-foreground">Paiement sécurisé · HelloAsso</p>
    </div>
  );
}