"use client";

import dynamic from "next/dynamic";

function IslandCarouselSkeleton() {
  return (
    <div
      aria-hidden
      className="min-h-[8.5rem] w-full animate-pulse rounded-[1.5rem] bg-primary/5 sm:min-h-[9rem]"
    />
  );
}

/** Defers framer-motion island until after first paint (dashboard / TV / share). */
export const LazyImpactMetaphorCarousel = dynamic(
  () =>
    import("@/components/impact-metaphors/impact-metaphor-carousel").then(
      (mod) => mod.ImpactMetaphorCarousel,
    ),
  {
    loading: () => <IslandCarouselSkeleton />,
    ssr: false,
  },
);
