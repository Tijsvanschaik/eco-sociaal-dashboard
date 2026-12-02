import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DeletedRegistrationNotice } from "@/components/registrations/deleted-registration-notice";

describe("<DeletedRegistrationNotice />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.history.replaceState({}, "", "/lev-groep/activiteiten?verwijderd=1&year=2026");
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows Dutch feedback and strips the query param", () => {
    render(<DeletedRegistrationNotice show />);

    expect(screen.getByRole("status")).toHaveTextContent(/registratie verwijderd/i);
    expect(window.location.search).toBe("?year=2026");

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.queryByRole("status")).toBeNull();
  });

  it("renders nothing when show is false", () => {
    render(<DeletedRegistrationNotice show={false} />);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
