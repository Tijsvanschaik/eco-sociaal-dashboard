"use client";

import { useEffect } from "react";

import { fireActivityConfetti } from "@/lib/celebration/confetti";

const HIGHLIGHT_MS = 3200;

/**
 * After create → dashboard redirect with ?nieuw=<id>:
 * smooth-scroll to the new card, fire celebration confetti, strip the query.
 */
export function RegistrationCelebrationEffect({
  registrationId,
}: {
  registrationId: string | null;
}) {
  useEffect(() => {
    if (!registrationId) return;

    let cancelled = false;
    const cardId = `registratie-${registrationId}`;
    const sectionId = "recente-activiteiten";

    const run = () => {
      if (cancelled) return;

      const card = document.getElementById(cardId);
      const section = document.getElementById(sectionId);
      const target = card ?? section;
      if (!target) return;

      target.scrollIntoView({ behavior: "smooth", block: card ? "center" : "start" });
      void fireActivityConfetti({ intensity: "celebration" });

      if (card) {
        card.dataset.celebrate = "true";
        window.setTimeout(() => {
          if (!cancelled) delete card.dataset.celebrate;
        }, HIGHLIGHT_MS);
      }

      const url = new URL(window.location.href);
      if (url.searchParams.has("nieuw")) {
        url.searchParams.delete("nieuw");
        const next = `${url.pathname}${url.search}${url.hash || `#${sectionId}`}`;
        window.history.replaceState({}, "", next);
      }
    };

    // Wait a tick so the feed has painted after navigation.
    const frame = window.requestAnimationFrame(() => {
      window.setTimeout(run, 80);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, [registrationId]);

  return null;
}
