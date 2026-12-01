"use client";

import dynamic from "next/dynamic";

/**
 * Defer react-markdown until the welcome / disclaimer band needs it.
 * Keeps the heavy markdown runtime out of the first dashboard JS chunk.
 */
export const LazySafeMarkdown = dynamic(
  () => import("@/components/ui/safe-markdown").then((mod) => mod.SafeMarkdown),
  {
    loading: () => null,
    ssr: true,
  },
);
