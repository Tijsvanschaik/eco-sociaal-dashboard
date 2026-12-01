import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RegistrationsFilters } from "@/components/dashboard/registrations-filters";

const replaceMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: replaceMock,
  }),
}));

describe("<RegistrationsFilters />", () => {
  it("updates the dashboard URL when a team is selected", () => {
    replaceMock.mockClear();

    render(
      <RegistrationsFilters
        filters={{ period: "all", teamId: null }}
        orgSlug="lev-groep"
        showTeamFilter
        teams={[{ id: "team-1", name: "Team A" }]}
      />,
    );

    expect(screen.queryByRole("button", { name: "30 dagen" })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Team"), { target: { value: "team-1" } });

    expect(replaceMock).toHaveBeenCalledWith("/lev-groep/dashboard?team=team-1", {
      scroll: false,
    });
  });

  it("renders nothing without a team filter", () => {
    const { container } = render(
      <RegistrationsFilters
        filters={{ period: "all", teamId: null }}
        orgSlug="lev-groep"
        showTeamFilter={false}
        teams={[{ id: "team-1", name: "Team A" }]}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
