import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LoginHero } from "@/components/brand/login-hero";

describe("<LoginHero />", () => {
  it("renders the brand heading and ECO SOCIAAL beeldmerk", () => {
    const { container } = render(<LoginHero />);

    expect(screen.getByRole("heading", { name: /eco-sociaal\s*dashboard/i })).toBeInTheDocument();
    const mark = container.querySelector('img[src*="beeldmerk-ecosociaal-wit"]');
    expect(mark).toBeTruthy();
  });
});
