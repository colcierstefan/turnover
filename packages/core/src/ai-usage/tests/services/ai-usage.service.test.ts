import { randomUUID } from "node:crypto";
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import aiUsageService from "@turnover/core/ai-usage/services/ai-usage.service";
import prisma from "@turnover/core/lib/db";

vi.mock("@turnover/core/config/env.config", () => ({
  default: {
    nodeEnv: "test",
    database: {
      url: "postgresql://turnover:turnover@localhost:5432/turnover",
    },
    aiMonthlyLimits: { chat: 3, diagnosis: 1, other: 0 },
  },
}));

const organizationId = randomUUID();
const otherOrganizationId = randomUUID();
const organizationIds = [organizationId, otherOrganizationId];

const backOnFirstOfJanuary = { availableAgainOn: "2027-01-01" };

describe("AiUsageService", () => {
  beforeEach(async () => {
    vi.useFakeTimers({
      now: new Date("2026-12-15T12:00:00Z"),
      toFake: ["Date"],
    });
    await prisma.organization.createMany({
      data: organizationIds.map((id) => ({ id, name: "AI usage test" })),
    });
  });

  afterEach(async () => {
    vi.useRealTimers();
    await prisma.organization.deleteMany({
      where: { id: { in: organizationIds } },
    });
  });

  afterAll(() => prisma.$disconnect());

  it("allows uses up to the limit, then says when the feature is back", async () => {
    for (let use = 0; use < 3; use++) {
      expect(await aiUsageService.takeUse(organizationId, "CHAT")).toBeNull();
    }

    expect(await aiUsageService.takeUse(organizationId, "CHAT")).toEqual(
      backOnFirstOfJanuary,
    );
    expect(
      await aiUsageService.getReachedLimit(organizationId, "CHAT"),
    ).toEqual(backOnFirstOfJanuary);
  });

  it("counts each organization on its own", async () => {
    await aiUsageService.takeUse(organizationId, "DIAGNOSIS");

    expect(
      await aiUsageService.getReachedLimit(organizationId, "DIAGNOSIS"),
    ).toEqual(backOnFirstOfJanuary);
    expect(
      await aiUsageService.getReachedLimit(otherOrganizationId, "DIAGNOSIS"),
    ).toBeNull();
    expect(
      await aiUsageService.takeUse(otherOrganizationId, "DIAGNOSIS"),
    ).toBeNull();
  });

  it("counts each kind of action on its own", async () => {
    await aiUsageService.takeUse(organizationId, "DIAGNOSIS");

    expect(
      await aiUsageService.getReachedLimit(organizationId, "CHAT"),
    ).toBeNull();
  });

  it("starts again at midnight in Bucharest on the first of the month", async () => {
    await aiUsageService.takeUse(organizationId, "DIAGNOSIS");

    vi.setSystemTime(new Date("2026-12-31T21:59:59Z"));
    expect(await aiUsageService.takeUse(organizationId, "DIAGNOSIS")).toEqual(
      backOnFirstOfJanuary,
    );

    vi.setSystemTime(new Date("2026-12-31T22:00:00Z"));
    expect(
      await aiUsageService.getReachedLimit(organizationId, "DIAGNOSIS"),
    ).toBeNull();
    expect(
      await aiUsageService.takeUse(organizationId, "DIAGNOSIS"),
    ).toBeNull();
    expect(await aiUsageService.takeUse(organizationId, "DIAGNOSIS")).toEqual({
      availableAgainOn: "2027-02-01",
    });
  });

  it("gives the last remaining use to only one of several parallel requests", async () => {
    await aiUsageService.takeUse(organizationId, "CHAT");
    await aiUsageService.takeUse(organizationId, "CHAT");

    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        aiUsageService.takeUse(organizationId, "CHAT"),
      ),
    );

    expect(results.filter((result) => result === null)).toHaveLength(1);
    const usage = await prisma.aiUsage.findMany({ where: { organizationId } });
    expect(usage).toEqual([
      { organizationId, month: "2026-12", kind: "CHAT", count: 3 },
    ]);
  });

  it("does not go past the limit when the first requests of a month are parallel", async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        aiUsageService.takeUse(organizationId, "CHAT"),
      ),
    );

    expect(results.filter((result) => result === null)).toHaveLength(3);
  });

  it("treats a limit of 0 as off and gives no return date", async () => {
    expect(await aiUsageService.takeUse(organizationId, "OTHER")).toEqual({
      availableAgainOn: null,
    });
    expect(
      await aiUsageService.getReachedLimit(organizationId, "OTHER"),
    ).toEqual({ availableAgainOn: null });
    expect(await prisma.aiUsage.count({ where: { organizationId } })).toBe(0);
  });
});
