import Link from "next/link";
import { BrandMark } from "@/components/shared/Brand";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
  showWordmark?: boolean;
  href?: string;
}

const sizeMap = { sm: "h-9", md: "h-11", lg: "h-14" } as const;

export function Logo({
  variant = "dark",
  size = "md",
  className,
  showWordmark = false,
  href,
}: LogoProps) {
  const color = variant === "light" ? "text-papier" : "text-encre";
  const content = (
    <span className={cn("inline-flex items-center gap-3", color, className)}>
      <BrandMark className={cn(sizeMap[size], "w-auto shrink-0")} title="BZ Family" />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="display text-[1.45rem] tracking-tight">BZ Family</span>
          <span
            className={cn(
              "mt-1 text-[10px] font-medium uppercase tracking-[0.2em]",
              variant === "light" ? "text-papier/55" : "text-encre/55"
            )}
          >
            Bourtzwiller · Mulhouse
          </span>
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center" aria-label="BZ Family — accueil">
        {content}
      </Link>
    );
  }
  return content;
}
