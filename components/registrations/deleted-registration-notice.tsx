"use client";

import { useEffect, useState } from "react";

import { Icon } from "@/components/ui/icon";

/**
 * Shows a short NL success banner after redirect from edit-delete
 * (`?verwijderd=1`), then strips the query so refresh is clean.
 */
export function DeletedRegistrationNotice({ show }: { show: boolean }) {
  const [visible, setVisible] = useState(show);

  useEffect(() => {
    if (!show) return;

    setVisible(true);
    const url = new URL(window.location.href);
    if (url.searchParams.has("verwijderd")) {
      url.searchParams.delete("verwijderd");
      const qs = url.searchParams.toString();
      window.history.replaceState({}, "", `${url.pathname}${qs ? `?${qs}` : ""}${url.hash}`);
    }

    const timer = window.setTimeout(() => setVisible(false), 5000);
    return () => window.clearTimeout(timer);
  }, [show]);

  if (!visible) return null;

  return (
    <output className="flex items-start gap-2 rounded-[1.25rem] border-2 border-primary/25 bg-primary-container px-4 py-3 text-sm font-medium text-foreground">
      <Icon name="check_circle" className="mt-0.5 text-base text-primary" filled />
      <span>Registratie verwijderd.</span>
    </output>
  );
}
