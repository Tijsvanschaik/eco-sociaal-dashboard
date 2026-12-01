import Image from "next/image";

import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  /** Accessible name; omit/empty for decorative use inside a labelled container. */
  title?: string;
  /** White wordmark for dark / primary surfaces. */
  variant?: "green" | "white";
};

/**
 * ECO SOCIAAL wordmark for product chrome (header / login).
 * CFTF branding is intentionally removed from the product UI.
 */
export function Logo({ title = "EcoSociaal", className, variant = "green" }: LogoProps) {
  const src =
    variant === "white" ? "/brand/logo-ecosociaal-wit.png" : "/brand/logo-ecosociaal-groen.png";

  return (
    <Image
      src={src}
      alt={title || ""}
      width={280}
      height={64}
      priority
      className={cn("block h-8 w-auto", className)}
      aria-hidden={title ? undefined : true}
    />
  );
}

type LevFooterMarkProps = {
  className?: string;
  /** Logo height in px; LEVgroep guidance ~40px for chrome. */
  height?: number;
};

/** LEVgroep mark for light footers / afzender rows. */
export function LevFooterMark({ className, height = 40 }: LevFooterMarkProps) {
  return (
    <Image
      src="/brand/logo-levgroep.png"
      alt="LEVgroep"
      width={200}
      height={height}
      className={cn("block w-auto", className)}
      style={{ height }}
    />
  );
}
