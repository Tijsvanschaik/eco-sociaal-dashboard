import { afterEach, describe, expect, it, vi } from "vitest";

import {
  type SwUpdateController,
  activateWaitingWorkerAndReload,
  shouldShowUpdatePrompt,
  subscribeToWaitingUpdate,
} from "@/lib/pwa/sw-update";

function createFakeSerwist(): SwUpdateController & {
  emit: (type: "waiting" | "controlling") => void;
  skipWaitingCalls: number;
} {
  const listeners = new Map<"waiting" | "controlling", Set<() => void>>();
  return {
    skipWaitingCalls: 0,
    addEventListener(type, listener) {
      const set = listeners.get(type) ?? new Set();
      set.add(listener);
      listeners.set(type, set);
    },
    removeEventListener(type, listener) {
      listeners.get(type)?.delete(listener);
    },
    messageSkipWaiting() {
      this.skipWaitingCalls += 1;
    },
    emit(type) {
      for (const listener of listeners.get(type) ?? []) {
        listener();
      }
    },
  };
}

describe("shouldShowUpdatePrompt", () => {
  it("is true only when both waiting and controlling workers exist", () => {
    const waiting = {} as ServiceWorker;
    const controller = {} as ServiceWorker;
    expect(shouldShowUpdatePrompt(waiting, controller)).toBe(true);
    expect(shouldShowUpdatePrompt(waiting, null)).toBe(false);
    expect(shouldShowUpdatePrompt(null, controller)).toBe(false);
    expect(shouldShowUpdatePrompt(undefined, undefined)).toBe(false);
  });
});

describe("subscribeToWaitingUpdate", () => {
  it("forwards waiting and cleans up on unsubscribe", () => {
    const serwist = createFakeSerwist();
    const onWaiting = vi.fn();
    const unsubscribe = subscribeToWaitingUpdate(serwist, onWaiting);

    serwist.emit("waiting");
    expect(onWaiting).toHaveBeenCalledTimes(1);

    unsubscribe();
    serwist.emit("waiting");
    expect(onWaiting).toHaveBeenCalledTimes(1);
  });
});

describe("activateWaitingWorkerAndReload", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("messages skipWaiting and reloads once on controlling", () => {
    vi.useFakeTimers();
    const serwist = createFakeSerwist();
    const reload = vi.fn();

    activateWaitingWorkerAndReload({
      serwist,
      reload,
      fallbackMs: 1500,
    });

    expect(serwist.skipWaitingCalls).toBe(1);
    expect(reload).not.toHaveBeenCalled();

    serwist.emit("controlling");
    expect(reload).toHaveBeenCalledTimes(1);

    // controlling again / fallback must not double-reload
    serwist.emit("controlling");
    vi.advanceTimersByTime(2000);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("falls back to a single reload if controlling never fires", () => {
    vi.useFakeTimers();
    const serwist = createFakeSerwist();
    const reload = vi.fn();

    activateWaitingWorkerAndReload({
      serwist,
      reload,
      fallbackMs: 1500,
    });

    vi.advanceTimersByTime(1499);
    expect(reload).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(reload).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(5000);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("cleanup prevents a late fallback reload", () => {
    vi.useFakeTimers();
    const serwist = createFakeSerwist();
    const reload = vi.fn();

    const cleanup = activateWaitingWorkerAndReload({
      serwist,
      reload,
      fallbackMs: 1500,
    });

    cleanup();
    vi.advanceTimersByTime(5000);
    serwist.emit("controlling");
    expect(reload).not.toHaveBeenCalled();
  });
});
