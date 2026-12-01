import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { InstallHintBanner } from "@/components/pwa/install-hint-banner";

function stubMatchMedia(mobile = false, standalone = false) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches:
        (query.includes("max-width") && mobile) ||
        (query.includes("display-mode: standalone") && standalone),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

function stubLocalStorage(initial: Record<string, string> = {}) {
  const storage = new Map<string, string>(Object.entries(initial));
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      storage.set(key, value);
    },
  });
  return storage;
}

describe("<InstallHintBanner />", () => {
  beforeEach(() => {
    stubMatchMedia(false, false);
    vi.restoreAllMocks();
  });

  it("renders nothing before eligibility is computed", () => {
    const { container } = render(<InstallHintBanner />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the banner after enough mobile visits", () => {
    stubMatchMedia(true, false);
    stubLocalStorage({ "eco-pwa-install-visits": "1" });

    render(<InstallHintBanner />);

    expect(screen.getByRole("region", { name: "App installeren" })).toBeInTheDocument();
    expect(screen.getByText(/Zet Eco-sociaal op je startscherm/i)).toBeInTheDocument();
  });

  it("registers beforeinstallprompt on mount even before the visit threshold", () => {
    stubMatchMedia(true, false);
    // After mount visitCount becomes 1 (< 2) → banner stays hidden.
    stubLocalStorage({ "eco-pwa-install-visits": "0" });

    Object.defineProperty(window.navigator, "userAgent", {
      configurable: true,
      value: "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile",
    });

    const addSpy = vi.spyOn(window, "addEventListener");

    const { container } = render(<InstallHintBanner />);

    expect(container).toBeEmptyDOMElement();
    expect(addSpy).toHaveBeenCalledWith("beforeinstallprompt", expect.any(Function));
  });

  it("shows Installeren when a deferred prompt was captured while the banner is visible", async () => {
    stubMatchMedia(true, false);
    stubLocalStorage({ "eco-pwa-install-visits": "1" });

    Object.defineProperty(window.navigator, "userAgent", {
      configurable: true,
      value: "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile",
    });

    let bipHandler: EventListener | undefined;
    vi.spyOn(window, "addEventListener").mockImplementation((type: string, listener) => {
      if (type === "beforeinstallprompt" && typeof listener === "function") {
        bipHandler = listener as EventListener;
      }
    });
    vi.spyOn(window, "removeEventListener").mockImplementation(() => undefined);

    render(<InstallHintBanner />);
    expect(screen.getByRole("region", { name: "App installeren" })).toBeInTheDocument();
    expect(bipHandler).toBeTypeOf("function");

    const bip = new Event("beforeinstallprompt") as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
    };
    bip.prompt = vi.fn(async () => undefined);
    bip.userChoice = Promise.resolve({ outcome: "accepted" });

    await act(async () => {
      bipHandler?.(bip);
    });

    expect(screen.getByRole("button", { name: "Installeren" })).toBeInTheDocument();
  });
});
