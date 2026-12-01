import Image from "next/image";

import { RegistrationPhoto } from "@/components/dashboard/registration-photo";
import { REGISTRATION_BRAND_FALLBACK_SRC } from "@/lib/categories/default-photo";
import { REGISTRATION_CARD_PHOTO_SIZES } from "@/lib/media/registration-photo";
import { cn } from "@/lib/utils";

/**
 * Brand fallback when a registration has no uploaded photo and no category
 * default. Retires the previous Picsum stock CDN placeholder.
 */
export function RegistrationPlaceholder({
  className,
  color,
  defaultPhotoUrl,
}: {
  className?: string;
  /** Category color wash behind the brand mark. */
  color?: string | null;
  /** @deprecated Kept for call-site compat; unused after Picsum removal. */
  id?: string;
  /** Optional pre-resolved category default; when set, render as photo. */
  defaultPhotoUrl?: string | null;
}) {
  if (defaultPhotoUrl) {
    return (
      <div
        className={cn("relative h-full w-full overflow-hidden bg-surface-container-low", className)}
      >
        <RegistrationPhoto
          alt=""
          src={defaultPhotoUrl}
          sizes={REGISTRATION_CARD_PHOTO_SIZES}
          className="h-full w-full"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/10"
        />
      </div>
    );
  }

  const wash = color?.trim() || "var(--primary)";

  return (
    <div
      className={cn("relative h-full w-full overflow-hidden bg-surface-container-low", className)}
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: `linear-gradient(145deg, color-mix(in srgb, ${wash} 55%, white) 0%, color-mix(in srgb, ${wash} 28%, #f6f8f2) 55%, #eef2e8 100%)`,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 25%, rgba(255,255,255,0.55), transparent 45%), radial-gradient(circle at 80% 75%, rgba(0,0,0,0.08), transparent 40%)",
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center p-6">
        <Image
          alt=""
          aria-hidden
          src={REGISTRATION_BRAND_FALLBACK_SRC}
          width={160}
          height={160}
          sizes="96px"
          className="h-[42%] max-h-24 w-auto max-w-[55%] object-contain opacity-90"
        />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-black/5"
      />
    </div>
  );
}
