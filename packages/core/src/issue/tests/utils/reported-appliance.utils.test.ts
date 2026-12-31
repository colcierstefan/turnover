import { describe, expect, it } from "vitest";

import {
  findReportedAppliance,
  listReportableCategories,
} from "@turnover/core/issue/utils/reported-appliance.utils";

const washingMachine = { id: "washer", category: "WASHING_MACHINE" as const };
const kitchenFridge = { id: "fridge-1", category: "FRIDGE" as const };
const hallFridge = { id: "fridge-2", category: "FRIDGE" as const };
const other = { id: "other", category: "OTHER" as const };

describe("listReportableCategories", () => {
  it("lists each category once, in the order of the appliances", () => {
    expect(
      listReportableCategories([kitchenFridge, hallFridge, washingMachine]),
    ).toEqual(["FRIDGE", "WASHING_MACHINE"]);
  });

  it("leaves out appliances filed under other", () => {
    expect(listReportableCategories([washingMachine, other])).toEqual([
      "WASHING_MACHINE",
    ]);
  });

  it("lists nothing for an apartment without appliances", () => {
    expect(listReportableCategories([])).toEqual([]);
  });
});

describe("findReportedAppliance", () => {
  it("finds the only appliance of the picked category", () => {
    expect(
      findReportedAppliance([kitchenFridge, washingMachine], "WASHING_MACHINE"),
    ).toBe(washingMachine);
  });

  it("finds nothing when two appliances share the picked category", () => {
    expect(
      findReportedAppliance([kitchenFridge, hallFridge], "FRIDGE"),
    ).toBeNull();
  });

  it("finds nothing for a category the apartment does not have", () => {
    expect(findReportedAppliance([kitchenFridge], "OVEN")).toBeNull();
  });

  it("finds nothing without a pick", () => {
    expect(findReportedAppliance([kitchenFridge], null)).toBeNull();
  });
});
