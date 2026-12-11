import Image from "next/image";

import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  /** Accessible name; omit/empty for decorative use inside a labelled container. */
  title?: string;
  /** White wordmark for dark / primary surfaces. */
  variant?: "green" | "white";
  /** Only for above-the-fold LCP candidates (welcome band / login). */
  priority?: boolean;
};

/**
 * ECO SOCIAAL wordmark for product chrome (header / login).
 * CFTF branding is intentionally removed from the product UI.
 */
export function Logo({
  title = "EcoSociaal",
  className,
  variant = "green",
  priority = false,
}: LogoProps) {
  const src =
    variant === "white" ? "/brand/logo-ecosociaal-wit.png" : "/brand/logo-ecosociaal-groen.png";

  return (
    <Image
      src={src}
      alt={title || ""}
      width={280}
      height={64}
      sizes="280px"
      priority={priority}
      className={cn("block h-8 w-auto", className)}
      aria-hidden={title ? undefined : true}
    />
  );
}

type LevMarkProps = {
  className?: string;
  /** Logo height in px; LEVgroep guidance ~40px for chrome. */
  height?: number;
  /**
   * `wordmark` = LEV wordmark + clover; `mark` = clover crop for collapsed
   * sidebar rails (not the tab/PWA favicon — that is EcoSociaal).
   */
  variant?: "wordmark" | "mark";
  /** Only for above-the-fold chrome (sidebar top). Footer should leave this off. */
  priority?: boolean;
};

/** LEVgroep brand for light chrome (sidebar top, footers, afzender). */
export function LevFooterMark({
  className,
  height = 40,
  variant = "wordmark",
  priority = false,
}: LevMarkProps) {
  const isMark = variant === "mark";
  return (
    <Image
      src={isMark ? "/brand/mark-levgroep.svg" : "/brand/logo-levgroep.svg"}
      alt="LEVgroep"
      width={isMark ? 44 : 173}
      height={height}
      className={cn("block w-auto", className)}
      style={{ height }}
      priority={priority}
      unoptimized
    />
  );
}
