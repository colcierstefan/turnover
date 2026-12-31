import { describe, expect, it } from "vitest";

import { listUnitsByUrgency } from "@turnover/core/unit/utils/unit-status.utils";

type OpenIssue = Parameters<typeof listUnitsByUrgency>[1][number];

const today = "2026-12-31";

const buildIssue = (overrides: Partial<OpenIssue> = {}): OpenIssue => ({
  unitId: "unit-1",
  applianceId: null,
  emergencyType: null,
  status: "NEW",
  scheduledFor: null,
  scheduledTime: null,
  diagnosis: null,
  ...overrides,
});

const buildVisit = (
  date: string,
  overrides: Partial<OpenIssue> = {},
): OpenIssue =>
  buildIssue({
    status: "SCHEDULED",
    scheduledFor: new Date(date),
    ...overrides,
  });

const getStatus = (issues: ReadonlyArray<OpenIssue>) =>
  listUnitsByUrgency([{ id: "unit-1" }], issues, today)[0].status;

describe("listUnitsByUrgency", () => {
  it("is all quiet without open issues", () => {
    expect(getStatus([])).toEqual({ kind: "ALL_QUIET" });
  });

  it("puts an emergency before a passed visit and other issues", () => {
    expect(
      getStatus([
        buildVisit("2026-12-30"),
        buildIssue(),
        buildIssue({ emergencyType: "GAS_SMELL" }),
      ]),
    ).toEqual({ kind: "EMERGENCY", emergencyType: "GAS_SMELL" });
  });

  it("puts a passed visit before other open issues", () => {
    expect(
      getStatus([
        buildIssue(),
        buildVisit("2026-12-30", { applianceId: "washer" }),
      ]),
    ).toEqual({ kind: "VISIT_PASSED", applianceId: "washer" });
  });

  it("counts a visit planned for today as coming", () => {
    const scheduledFor = new Date("2026-12-31");
    expect(
      getStatus([buildVisit("2026-12-31", { scheduledTime: "10:00" })]),
    ).toEqual({
      kind: "VISIT_COMING",
      applianceId: null,
      scheduledFor,
      scheduledTime: "10:00",
    });
  });

  it("names the appliance of a single open issue", () => {
    expect(getStatus([buildIssue({ applianceId: "washer" })])).toEqual({
      kind: "OPEN_ISSUE",
      applianceId: "washer",
      problemTitle: null,
    });
  });

  it("carries the problem title of a single open issue", () => {
    expect(
      getStatus([
        buildIssue({
          diagnosis: { problemTitle: "The washing machine won't drain" },
        }),
      ]),
    ).toMatchObject({
      kind: "OPEN_ISSUE",
      problemTitle: "The washing machine won't drain",
    });
  });

  it("counts every open issue when one of several has no visit", () => {
    expect(getStatus([buildVisit("2027-01-02"), buildIssue()])).toEqual({
      kind: "OPEN_ISSUES",
      count: 2,
    });
  });

  it("shows the earliest of several coming visits", () => {
    expect(
      getStatus([
        buildVisit("2027-01-05", { applianceId: "oven" }),
        buildVisit("2027-01-02", {
          applianceId: "fridge",
          scheduledTime: "14:00",
        }),
        buildVisit("2027-01-02", {
          applianceId: "washer",
          scheduledTime: "09:00",
        }),
      ]),
    ).toMatchObject({ kind: "VISIT_COMING", applianceId: "washer" });
  });

  it("orders units by urgency and keeps the given order between equals", () => {
    const units = ["quiet", "coming", "open-b", "passed", "open-a", "gas"].map(
      (id) => ({ id }),
    );
    const issues = [
      buildVisit("2027-01-02", { unitId: "coming" }),
      buildIssue({ unitId: "open-b" }),
      buildIssue({ unitId: "open-a" }),
      buildIssue({ unitId: "open-a" }),
      buildVisit("2026-12-01", { unitId: "passed" }),
      buildIssue({ unitId: "gas", emergencyType: "WATER_LEAK" }),
    ];

    expect(
      listUnitsByUrgency(units, issues, today).map((unit) => unit.id),
    ).toEqual(["gas", "passed", "open-b", "open-a", "coming", "quiet"]);
  });
});
