import Image from "next/image";

import {
  REGISTRATION_CARD_PHOTO_SIZES,
  shouldUnoptimizeMediaUrl,
} from "@/lib/media/registration-photo";
import { cn } from "@/lib/utils";

type RegistrationPhotoProps = {
  alt: string;
  src: string;
  className?: string;
  sizes?: string;
  /** Only for above-the-fold LCP candidates (e.g. first TV hero frame). */
  priority?: boolean;
};

/**
 * Registration / category-default photo via `next/image`.
 * Signed URLs stay `unoptimized` so expired tokens are not cached by the optimizer.
 */
export function RegistrationPhoto({
  alt,
  src,
  className,
  sizes = REGISTRATION_CARD_PHOTO_SIZES,
  priority = false,
}: RegistrationPhotoProps) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={shouldUnoptimizeMediaUrl(src)}
      className={cn("object-cover", className)}
    />
  );
}
