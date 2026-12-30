// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { RecipeBody, type IngredientRow } from "@/components/recipe/RecipeBody";

// Vitest runs with globals: false, so RTL's implicit cleanup never
// registers itself — do it explicitly or `screen` queries accumulate
// across tests.
afterEach(cleanup);

const CAKE = "For the cake";
const ICING = "For the icing";

function ing(partial: Partial<IngredientRow> & { id: string; name: string }): IngredientRow {
  return {
    quantity: null,
    quantityNumeric: null,
    unit: null,
    note: null,
    section: null,
    ...partial,
  };
}

function renderBody(ingredients: IngredientRow[]) {
  render(<RecipeBody ingredients={ingredients} steps={[]} servings="4" servingsNumeric={4} />);
}

describe("RecipeBody ingredient sections", () => {
  it("renders one heading per consecutive section run", () => {
    renderBody([
      ing({
        id: "1",
        name: "flour",
        quantity: "2",
        quantityNumeric: 2,
        unit: "cups",
        section: CAKE,
      }),
      ing({
        id: "2",
        name: "salt",
        quantity: "1",
        quantityNumeric: 1,
        unit: "tsp",
        section: CAKE,
      }),
      ing({
        id: "3",
        name: "butter",
        quantity: "1/2",
        quantityNumeric: 0.5,
        unit: "cup",
        section: ICING,
      }),
    ]);

    expect(screen.getAllByRole("heading", { name: CAKE })).toHaveLength(1);
    expect(screen.getAllByRole("heading", { name: ICING })).toHaveLength(1);
    // Ingredients still render inside their groups.
    expect(screen.getByText("flour")).toBeTruthy();
    expect(screen.getByText("butter")).toBeTruthy();
  });

  it("renders rows without a section without a heading", () => {
    renderBody([
      ing({ id: "1", name: "flour", section: CAKE }),
      ing({ id: "2", name: "a pinch of fleur de sel" }),
    ]);

    // The "Ingredients" h2 plus the single section h3 — the ungrouped
    // row contributes no heading of its own.
    expect(screen.getAllByRole("heading", { name: CAKE })).toHaveLength(1);
    expect(screen.getByText("a pinch of fleur de sel")).toBeTruthy();
  });

  it("splits a section into two headings when its rows are not consecutive", () => {
    renderBody([
      ing({ id: "1", name: "flour", section: CAKE }),
      ing({ id: "2", name: "a sprinkle of cocoa" }),
      ing({ id: "3", name: "more flour", section: CAKE }),
    ]);

    // Consecutive-only grouping: the same heading used in two separate
    // runs renders twice, matching the order the author typed.
    expect(screen.getAllByRole("heading", { name: CAKE })).toHaveLength(2);
  });

  it("treats a blank-after-trim section as no section", () => {
    renderBody([ing({ id: "1", name: "flour", section: "   " }), ing({ id: "2", name: "salt" })]);

    // Blank rows must not produce a phantom empty heading, and must
    // group together as ungrouped rows.
    expect(screen.queryAllByRole("heading")).toHaveLength(1); // just "Ingredients"
    expect(screen.getByText("flour")).toBeTruthy();
  });
});
