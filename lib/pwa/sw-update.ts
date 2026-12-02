/**
 * Service-worker update helpers (Serwist / Workbox pattern).
 * Keep pure so unit tests can cover the Ververs → skipWaiting → reload race.
 */

export const SKIP_WAITING_MESSAGE = { type: "SKIP_WAITING" } as const;

export type SwUpdateController = {
  addEventListener: (type: "waiting" | "controlling", listener: () => void) => void;
  removeEventListener: (type: "waiting" | "controlling", listener: () => void) => void;
  messageSkipWaiting: () => void;
};

/** True when a waiting worker exists while a controller already serves the page. */
export function shouldShowUpdatePrompt(
  waiting: ServiceWorker | null | undefined,
  controller: ServiceWorker | null | undefined,
): boolean {
  return Boolean(waiting && controller);
}

/** Subscribe to Serwist `waiting` (including wasWaitingBeforeRegister). */
export function subscribeToWaitingUpdate(
  serwist: Pick<SwUpdateController, "addEventListener" | "removeEventListener">,
  onWaiting: () => void,
): () => void {
  serwist.addEventListener("waiting", onWaiting);
  return () => serwist.removeEventListener("waiting", onWaiting);
}

type ActivateOptions = {
  serwist: Pick<
    SwUpdateController,
    "addEventListener" | "removeEventListener" | "messageSkipWaiting"
  >;
  reload: () => void;
  /** Safety reload if `controlling` never fires (e.g. no waiting worker). */
  fallbackMs?: number;
  setTimeoutFn?: (handler: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimeoutFn?: (id: ReturnType<typeof setTimeout>) => void;
};

/**
 * Activate the waiting service worker, then reload exactly once when it takes
 * control. Avoids reload-before-activate races that leave a perpetual waiter.
 */
export function activateWaitingWorkerAndReload(options: ActivateOptions): () => void {
  const {
    serwist,
    reload,
    fallbackMs = 1500,
    setTimeoutFn = setTimeout,
    clearTimeoutFn = clearTimeout,
  } = options;

  let refreshing = false;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const cleanup = () => {
    serwist.removeEventListener("controlling", onControlling);
    if (timeoutId !== undefined) {
      clearTimeoutFn(timeoutId);
      timeoutId = undefined;
    }
  };

  const doReload = () => {
    if (refreshing) return;
    refreshing = true;
    cleanup();
    reload();
  };

  const onControlling = () => {
    doReload();
  };

  serwist.addEventListener("controlling", onControlling);
  serwist.messageSkipWaiting();
  timeoutId = setTimeoutFn(doReload, fallbackMs);

  return cleanup;
}
