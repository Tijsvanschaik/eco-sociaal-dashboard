import Image from "next/image";
import type * as React from "react";

import { type BrandIconTone, brandIconSrc, brandKeyFromMaterialName } from "@/lib/brand-icons";
import { cn } from "@/lib/utils";

type IconProps = Omit<React.ComponentProps<"span">, "children"> & {
  name: string;
  filled?: boolean;
  /** Pack tone when a LEVgroep SVG exists for this Material name. */
  tone?: BrandIconTone;
};

/**
 * Icon primitive: prefers LEVgroep SVG pack when a mapping exists,
 * otherwise Material Symbols Outlined (self-hosted subset).
 */
export function Icon({
  name,
  filled,
  tone = "groen",
  className,
  "aria-label": ariaLabel,
  ...rest
}: IconProps) {
  const brandKey = brandKeyFromMaterialName(name);
  const src = brandKey ? brandIconSrc(brandKey, tone) : null;

  if (src) {
    return (
      <span
        data-slot="icon"
        data-brand-icon={brandKey ?? undefined}
        aria-hidden={ariaLabel ? undefined : true}
        aria-label={ariaLabel}
        role={ariaLabel ? "img" : undefined}
        className={cn(
          "inline-flex h-[1.25em] w-[1.25em] shrink-0 items-center justify-center text-[1.5rem] leading-none",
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

  return (
    <span
      data-slot="icon"
      aria-hidden={ariaLabel ? undefined : true}
      aria-label={ariaLabel}
      role={ariaLabel ? "img" : undefined}
      className={cn(
        "material-symbols-outlined text-2xl leading-none",
        filled && "is-filled",
        className,
      )}
      {...rest}
    >
      {name}
    </span>
  );
}
