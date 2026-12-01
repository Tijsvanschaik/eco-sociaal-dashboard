import { groupInterventionsByCategory } from "@/lib/registration/group-interventions-by-category";
import { describe, expect, it } from "vitest";

const interventions = [
  {
    id: "a",
    name: "Fietsen",
    categoryId: "cat-mob",
    categoryName: "Mobiliteit",
  },
  {
    id: "c",
    name: "Workshop duurzaamheid",
    categoryId: "cat-energie",
    categoryName: "Energie",
  },
  {
    id: "b",
    name: "Energiecoach",
    categoryId: "cat-energie",
    categoryName: "Energie",
  },
];

describe("groupInterventionsByCategory", () => {
  it("groups by category and sorts categories and items in Dutch locale", () => {
    expect(groupInterventionsByCategory(interventions)).toEqual([
      {
        categoryId: "cat-energie",
        categoryName: "Energie",
        items: [
          expect.objectContaining({ id: "b", name: "Energiecoach" }),
          expect.objectContaining({ id: "c", name: "Workshop duurzaamheid" }),
        ],
      },
      {
        categoryId: "cat-mob",
        categoryName: "Mobiliteit",
        items: [expect.objectContaining({ id: "a", name: "Fietsen" })],
      },
    ]);
  });
});
