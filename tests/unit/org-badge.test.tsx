import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OrgBadge } from "@/components/app-shell/org-badge";
import { SidebarProvider, useSidebar } from "@/components/app-shell/sidebar-context";

function CollapseTrigger() {
  const sidebar = useSidebar();
  return (
    <button type="button" onClick={sidebar?.toggle}>
      toggle
    </button>
  );
}

describe("<OrgBadge />", () => {
  it("shows the LEVgroep wordmark at the top", () => {
    render(
      <SidebarProvider>
        <OrgBadge
          org={{ id: "1", name: "LEVgroep", slug: "levgroep" }}
          userDisplayName="tijs@example.com"
        />
      </SidebarProvider>,
    );

    const logos = screen.getAllByRole("img", { name: "LEVgroep" });
    expect(logos.length).toBeGreaterThan(0);
    expect(logos[0]?.getAttribute("src")).toContain("logo-levgroep");
  });

  it("switches to the clover mark when the sidebar collapses", () => {
    render(
      <SidebarProvider>
        <CollapseTrigger />
        <OrgBadge
          org={{ id: "1", name: "LEVgroep", slug: "levgroep" }}
          userDisplayName="tijs@example.com"
        />
      </SidebarProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /toggle/i }));

    const logos = screen.getAllByRole("img", { name: "LEVgroep" });
    expect(logos.some((img) => img.getAttribute("src")?.includes("mark-levgroep"))).toBe(true);
  });
});
