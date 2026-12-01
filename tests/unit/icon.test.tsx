import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Icon } from "@/components/ui/icon";

describe("<Icon />", () => {
  it("prefers a LEVgroep pack SVG when a brand mapping exists", () => {
    render(<Icon name="eco" data-testid="eco" />);
    const el = screen.getByTestId("eco");
    expect(el).toHaveAttribute("data-brand-icon", "ecoscore");
    expect(el.querySelector("img")).toHaveAttribute(
      "src",
      expect.stringContaining("/icons/lev/groen/expertise_duurzaamheid_groen.svg"),
    );
  });

  it("falls back to Material Symbols for unmapped names", () => {
    render(<Icon name="admin_panel_settings" data-testid="admin" />);
    const el = screen.getByTestId("admin");
    expect(el.tagName).toBe("SPAN");
    expect(el).toHaveTextContent("admin_panel_settings");
    expect(el).toHaveClass("material-symbols-outlined");
    expect(el).toHaveAttribute("aria-hidden", "true");
  });

  it("applies the filled variant class on Material fallback when filled", () => {
    render(<Icon name="admin_panel_settings" filled data-testid="admin-filled" />);
    expect(screen.getByTestId("admin-filled")).toHaveClass("is-filled");
  });

  it("exposes an accessible label when aria-label is provided", () => {
    render(<Icon name="eco" aria-label="Eco-icoon" />);
    const el = screen.getByRole("img", { name: /eco-icoon/i });
    expect(el).toBeInTheDocument();
    expect(el).not.toHaveAttribute("aria-hidden");
  });
});
