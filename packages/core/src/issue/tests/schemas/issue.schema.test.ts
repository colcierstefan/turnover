import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  scheduleIssueVisitInputSchema,
  submitIssueReportInputSchema,
} from "@turnover/core/issue/schemas/issue.schema";

const issueId = "0c7a3d7e-2f4b-4f43-8c3a-5b1e1f6e2d22";

describe("scheduleIssueVisitInputSchema", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T22:30:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("rejects a visit day before today in Bucharest", () => {
    expect(
      scheduleIssueVisitInputSchema.safeParse({
        issueId,
        scheduledFor: "2026-12-01",
        scheduledTime: "",
      }).success,
    ).toBe(false);
  });

  it("accepts today in Bucharest", () => {
    expect(
      scheduleIssueVisitInputSchema.safeParse({
        issueId,
        scheduledFor: "2026-12-02",
        scheduledTime: "",
      }).success,
    ).toBe(true);
  });
});

describe("submitIssueReportInputSchema", () => {
  const report = {
    reportToken: "report-token",
    reporterRole: "GUEST",
    reporterName: "",
    reporterLanguage: "EN",
    description: "It does not start",
    photos: [],
  };

  it("keeps the picked category", () => {
    expect(
      submitIssueReportInputSchema.parse({
        ...report,
        applianceCategory: "OVEN",
      }).applianceCategory,
    ).toBe("OVEN");
  });

  it("reads something else and no pick as no category", () => {
    expect(
      submitIssueReportInputSchema.parse({ ...report, applianceCategory: "" })
        .applianceCategory,
    ).toBeNull();
    expect(
      submitIssueReportInputSchema.parse(report).applianceCategory,
    ).toBeNull();
  });
});
