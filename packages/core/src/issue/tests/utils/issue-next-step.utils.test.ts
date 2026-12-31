import { describe, expect, it } from "vitest";

import {
  findNextVisit,
  getIssueNextStep,
  groupIssuesForToday,
} from "@turnover/core/issue/utils/issue-next-step.utils";

type OpenIssue = Parameters<typeof getIssueNextStep>[0];

const today = "2026-12-31";
const yesterday = new Date("2026-12-30");
const tomorrow = new Date("2027-01-01");
const underWarranty = { warrantyStatus: "UNDER_WARRANTY" as const };

const buildIssue = (overrides: Partial<OpenIssue> = {}): OpenIssue => ({
  emergencyType: null,
  status: "DIAGNOSED",
  category: "REPAIR",
  scheduledFor: null,
  scheduledTime: null,
  appliance: { warrantyStatus: "UNKNOWN" },
  ...overrides,
});

const getPlace = (overrides: Partial<OpenIssue>) => {
  const groups = groupIssuesForToday([buildIssue(overrides)], today);
  return Object.entries(groups).flatMap(([group, issues]) =>
    issues.map(({ nextStep }) => ({ group, nextStep })),
  );
};

describe("findNextVisit", () => {
  const buildVisit = (
    overrides: Partial<OpenIssue & { handymanId: string | null }>,
  ) => ({
    ...buildIssue({ status: "SCHEDULED", scheduledFor: tomorrow }),
    handymanId: "handyman-1",
    ...overrides,
  });

  it("returns the earliest visit by day and time", () => {
    const nextWeek = buildVisit({ scheduledFor: new Date("2027-01-07") });
    const afternoon = buildVisit({ scheduledTime: "15:00" });
    const morning = buildVisit({ scheduledTime: "09:30" });

    expect(findNextVisit([nextWeek, afternoon, morning], today)).toBe(morning);
  });

  it("includes a visit today and one for an emergency", () => {
    const emergencyToday = buildVisit({
      emergencyType: "WATER_LEAK",
      scheduledFor: new Date(today),
    });

    expect(findNextVisit([buildVisit({}), emergencyToday], today)).toBe(
      emergencyToday,
    );
  });

  it.each([
    ["a passed visit", { scheduledFor: yesterday }],
    ["a visit without a known handyman", { handymanId: null }],
    [
      "an issue without a visit",
      { status: "CONTACTED" as const, scheduledFor: null },
    ],
  ])("leaves out %s", (_case, overrides) => {
    expect(findNextVisit([buildVisit(overrides)], today)).toBeNull();
  });
});

describe("groupIssuesForToday", () => {
  it.each<[string, Partial<OpenIssue>, string, string]>([
    [
      "asks to diagnose an issue without a diagnosis",
      { status: "NEW", category: null },
      "needsManager",
      "DIAGNOSE",
    ],
    [
      "shows the warranty steps under warranty, also when it needs a handyman",
      { appliance: underWarranty },
      "needsManager",
      "SEE_WARRANTY_STEPS",
    ],
    [
      "asks to message a handyman for a repair",
      { category: "REPAIR" },
      "needsManager",
      "MESSAGE_HANDYMAN",
    ],
    [
      "asks to message a handyman when no appliance is involved",
      { category: "REPAIR", appliance: null },
      "needsManager",
      "MESSAGE_HANDYMAN",
    ],
    [
      "shows the steps for a problem the manager can fix",
      { category: "SELF_FIX" },
      "needsManager",
      "SEE_STEPS",
    ],
    [
      "shows the steps when a part must be bought",
      { category: "PART" },
      "needsManager",
      "SEE_STEPS",
    ],
    [
      "shows the steps when the appliance should be replaced",
      { category: "REPLACE" },
      "needsManager",
      "SEE_STEPS",
    ],
    [
      "asks for the visit once a handyman was messaged",
      { status: "CONTACTED", appliance: underWarranty },
      "needsManager",
      "SET_VISIT",
    ],
    [
      "asks for the visit when a handyman was messaged before any diagnosis",
      { status: "CONTACTED", category: null },
      "needsManager",
      "SET_VISIT",
    ],
    [
      "asks for a new visit when a reopened issue still has its old visit date",
      { status: "CONTACTED", scheduledFor: yesterday },
      "needsManager",
      "SET_VISIT",
    ],
    [
      "asks whether it was fixed once the visit day has passed",
      { status: "SCHEDULED", scheduledFor: yesterday, category: null },
      "needsManager",
      "CONFIRM_FIX",
    ],
    [
      "counts a visit planned for today as arranged",
      { status: "SCHEDULED", scheduledFor: new Date(today) },
      "arranged",
      "WAIT_FOR_VISIT",
    ],
    [
      "counts a later visit as arranged",
      { status: "SCHEDULED", scheduledFor: tomorrow },
      "arranged",
      "WAIT_FOR_VISIT",
    ],
  ])("%s", (_name, overrides, group, nextStep) => {
    expect(getPlace(overrides)).toEqual([{ group, nextStep }]);
  });

  it.each<[string, Partial<OpenIssue>]>([
    ["without a diagnosis", { status: "NEW", category: null }],
    ["with a coming visit", { status: "SCHEDULED", scheduledFor: tomorrow }],
    ["with a passed visit", { status: "SCHEDULED", scheduledFor: yesterday }],
    ["with a messaged handyman", { status: "CONTACTED" }],
  ])("keeps an emergency %s in the emergencies", (_name, overrides) => {
    expect(getPlace({ ...overrides, emergencyType: "GAS_SMELL" })).toEqual([
      { group: "emergencies", nextStep: expect.any(String) },
    ]);
  });

  it("orders arranged issues by visit day and time and keeps the given order elsewhere", () => {
    const issues = [
      { id: "repair-b" },
      { id: "late", scheduledFor: new Date("2027-01-05") },
      { id: "afternoon", scheduledFor: tomorrow, scheduledTime: "14:00" },
      { id: "morning", scheduledFor: tomorrow, scheduledTime: "09:00" },
      { id: "repair-a" },
    ].map(({ id, ...visit }) => ({
      ...buildIssue({
        ...visit,
        status: visit.scheduledFor ? "SCHEDULED" : "DIAGNOSED",
      }),
      id,
    }));

    const groups = groupIssuesForToday(issues, today);

    expect(groups.arranged.map(({ id }) => id)).toEqual([
      "morning",
      "afternoon",
      "late",
    ]);
    expect(groups.needsManager.map(({ id }) => id)).toEqual([
      "repair-b",
      "repair-a",
    ]);
  });
});

describe("getIssueNextStep", () => {
  it.each(["SELF_FIX", "PART", "REPAIR", "REPLACE"] as const)(
    "asks to message a handyman about an emergency diagnosed as %s, even under warranty",
    (category) => {
      expect(
        getIssueNextStep(
          buildIssue({
            emergencyType: "WATER_LEAK",
            category,
            appliance: underWarranty,
          }),
          today,
        ),
      ).toBe("MESSAGE_HANDYMAN");
    },
  );
});
