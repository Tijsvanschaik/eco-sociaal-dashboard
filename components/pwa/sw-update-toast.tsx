"use client";

import { useSerwist } from "@serwist/next/react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  activateWaitingWorkerAndReload,
  shouldShowUpdatePrompt,
  subscribeToWaitingUpdate,
} from "@/lib/pwa/sw-update";

export function SwUpdateToast() {
  const { serwist } = useSerwist();
  const [visible, setVisible] = useState(false);
  const activatingRef = useRef(false);
  const activateCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === "development" || !serwist) {
      return;
    }

    const show = () => setVisible(true);
    const unsubscribe = subscribeToWaitingUpdate(serwist, show);

    // Catch a waiter that became ready before this effect subscribed to `waiting`.
    let cancelled = false;
    void navigator.serviceWorker.getRegistration().then((registration) => {
      if (
        !cancelled &&
        shouldShowUpdatePrompt(registration?.waiting, navigator.serviceWorker.controller)
      ) {
        show();
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
      activateCleanupRef.current?.();
      activateCleanupRef.current = null;
    };
  }, [serwist]);

  const onRefresh = useCallback(() => {
    if (!serwist || activatingRef.current) return;

    activatingRef.current = true;
    setVisible(false);

    activateCleanupRef.current = activateWaitingWorkerAndReload({
      serwist,
      reload: () => {
        window.location.reload();
      },
    });
  }, [serwist]);

  if (!visible) return null;

  return (
    <output className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-lg sm:inset-x-auto sm:right-4">
      <p className="text-sm text-foreground">Nieuwe versie beschikbaar</p>
      <button
        type="button"
        onClick={onRefresh}
        className="shrink-0 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
      >
        Ververs
      </button>
    </output>
  );
}
