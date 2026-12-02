import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const serwistListeners = new Map<string, Set<() => void>>();
const messageSkipWaiting = vi.fn();

vi.mock("@serwist/next/react", () => ({
  useSerwist: () => ({
    serwist: {
      addEventListener: (type: string, listener: () => void) => {
        const set = serwistListeners.get(type) ?? new Set();
        set.add(listener);
        serwistListeners.set(type, set);
      },
      removeEventListener: (type: string, listener: () => void) => {
        serwistListeners.get(type)?.delete(listener);
      },
      messageSkipWaiting,
    },
  }),
}));

import { SwUpdateToast } from "@/components/pwa/sw-update-toast";

function emit(type: string) {
  for (const listener of serwistListeners.get(type) ?? []) {
    listener();
  }
}

describe("<SwUpdateToast />", () => {
  beforeEach(() => {
    serwistListeners.clear();
    messageSkipWaiting.mockClear();
    vi.stubGlobal("navigator", {
      serviceWorker: {
        getRegistration: vi.fn(async () => undefined),
        controller: {},
      },
    });
  });

  it("shows the banner on Serwist waiting and hides it when Ververs activates the waiter", async () => {
    render(<SwUpdateToast />);
    expect(screen.queryByText("Nieuwe versie beschikbaar")).toBeNull();

    await act(async () => {
      emit("waiting");
    });

    expect(screen.getByText("Nieuwe versie beschikbaar")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ververs" }));

    expect(messageSkipWaiting).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Nieuwe versie beschikbaar")).toBeNull();
    // Reload-once-on-controlling is covered in sw-update.test.ts (jsdom
    // cannot reliably stub window.location.reload).
  });
});
