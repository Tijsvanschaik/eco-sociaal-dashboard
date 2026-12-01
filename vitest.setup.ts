import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

vi.stubGlobal(
  "ResizeObserver",
  class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

// Resolve lazy markdown eagerly in unit tests (production uses next/dynamic).
vi.mock("@/components/ui/lazy-safe-markdown", async () => {
  const { SafeMarkdown } = await import("@/components/ui/safe-markdown");
  return { LazySafeMarkdown: SafeMarkdown };
});
