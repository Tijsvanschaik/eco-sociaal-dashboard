import Image from "next/image";
import type * as React from "react";

import { Icon } from "@/components/ui/icon";
import {
  BRAND_ICON_MATERIAL_FALLBACK,
  type BrandIconKey,
  type BrandIconTone,
  brandIconSrc,
  brandKeyFromMaterialName,
} from "@/lib/brand-icons";
import { cn } from "@/lib/utils";

type BrandIconProps = {
  /** Pack key, or a Material name that maps onto a pack key. */
  name: BrandIconKey | string;
  tone?: BrandIconTone;
  filled?: boolean;
  className?: string;
  "aria-label"?: string;
} & Omit<React.ComponentProps<"span">, "children" | "color">;

/**
 * Prefers LEVgroep SVG pack icons; falls back to Material Symbols via `<Icon />`.
 */
export function BrandIcon({
  name,
  tone = "groen",
  filled,
  className,
  "aria-label": ariaLabel,
  ...rest
}: BrandIconProps) {
  const key =
    (name as BrandIconKey) in BRAND_ICON_MATERIAL_FALLBACK
      ? (name as BrandIconKey)
      : brandKeyFromMaterialName(name);
  const src = key ? brandIconSrc(key, tone) : null;

  if (src) {
    return (
      <span
        data-slot="brand-icon"
        aria-hidden={ariaLabel ? undefined : true}
        aria-label={ariaLabel}
        role={ariaLabel ? "img" : undefined}
        className={cn(
          "inline-flex h-[1.25em] w-[1.25em] shrink-0 items-center justify-center",
          className,
        )}
        {...rest}
      >
        <Image
          src={src}
          alt=""
          width={24}
          height={24}
          className="h-full w-full object-contain"
          unoptimized
        />
      </span>
    );
  }

  const material = key ? BRAND_ICON_MATERIAL_FALLBACK[key] : name;
  return (
    <Icon name={material} filled={filled} className={className} aria-label={ariaLabel} {...rest} />
  );
}
