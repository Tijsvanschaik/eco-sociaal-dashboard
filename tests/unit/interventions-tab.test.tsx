import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { InterventionsTab } from "@/components/settings/interventions-tab";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("@/app/(app)/[orgSlug]/beheer/actions", () => ({
  archiveCategory: vi.fn(),
  archiveIntervention: vi.fn(),
  clearCategoryDefaultPhoto: vi.fn(),
  createCategory: vi.fn(),
  createIntervention: vi.fn(),
  updateCategory: vi.fn(),
  updateIntervention: vi.fn(),
  uploadCategoryDefaultPhoto: vi.fn(),
}));

const categories = [
  {
    id: "cat-1",
    name: "Mobiliteit",
    color: "#3b82f6",
    defaultPhotoUrl: "/assets/category-defaults/mobiliteit.jpg",
  },
  { id: "cat-2", name: "Energie", color: "#10b981", defaultPhotoUrl: null },
];

const interventions = [
  {
    id: "int-1",
    name: "Fietsen",
    category_id: "cat-1",
    eco_unit: "km",
    social_unit: "personen",
    co2_factor_kg: 0.17,
    social_score_factor: 0.5,
  },
  {
    id: "int-2",
    name: "Energiecoach",
    category_id: "cat-2",
    eco_unit: "uur",
    social_unit: "personen",
    co2_factor_kg: 3.05,
    social_score_factor: 1.22,
  },
];

describe("<InterventionsTab />", () => {
  it("renders the table and opens the create intervention modal", () => {
    render(
      <InterventionsTab
        categories={categories}
        interventions={interventions}
        orgSlug="lev-groep"
      />,
    );

    expect(screen.getByRole("heading", { name: /activiteiten/i })).toBeInTheDocument();
    expect(screen.getAllByText("Fietsen").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Energiecoach").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: /nieuwe activiteit/i }));

    expect(screen.getByRole("dialog", { name: /nieuwe activiteit/i })).toBeInTheDocument();
  });

  it("filters interventions by category chip", () => {
    render(
      <InterventionsTab
        categories={categories}
        interventions={interventions}
        orgSlug="lev-groep"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /filter op mobiliteit/i }));

    expect(screen.getAllByText("Fietsen").length).toBeGreaterThan(0);
    expect(screen.queryByText("Energiecoach")).not.toBeInTheDocument();
  });

  it("opens inline editing when clicking a cell value", () => {
    render(
      <InterventionsTab
        categories={categories}
        interventions={interventions}
        orgSlug="lev-groep"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /klimaat-eenheid bewerken: km/i }));

    expect(screen.getByDisplayValue("km")).toBeInTheDocument();
  });

  it("opens category dropdown when clicking the category cell", () => {
    render(
      <InterventionsTab
        categories={categories}
        interventions={interventions}
        orgSlug="lev-groep"
      />,
    );

    const [categoryButton] = screen.getAllByRole("button", {
      name: /categorie bewerken: mobiliteit/i,
    });
    if (!categoryButton) throw new Error("Expected category edit button");
    fireEvent.click(categoryButton);

    expect(screen.getAllByRole("combobox", { name: /categorie bewerken/i }).length).toBeGreaterThan(
      0,
    );
  });

  it("shows category default photo controls on the Activiteiten tab", () => {
    render(
      <InterventionsTab
        categories={categories}
        interventions={interventions}
        orgSlug="lev-groep"
      />,
    );

    expect(screen.getByText(/standaardfoto per categorie/i)).toBeInTheDocument();
    expect(
      screen.getByText(/wordt getoond als een activiteit geen eigen foto heeft/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/ontbreekt/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /vervangen/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /uploaden/i })).toBeInTheDocument();
  });
});
