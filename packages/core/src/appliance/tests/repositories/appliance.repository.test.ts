import { describe, expect, it, vi } from "vitest";

import applianceRepository from "@turnover/core/appliance/repositories/appliance.repository";
import prisma from "@turnover/core/lib/db";

vi.mock("@turnover/core/lib/db", () => ({
  default: { appliance: { findMany: vi.fn() } },
}));

describe("ApplianceRepository", () => {
  it("leaves retired appliances out of the active ones of a unit", async () => {
    await applianceRepository.listActiveByUnitId("unit-1");

    expect(prisma.appliance.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { unitId: "unit-1", retiredAt: null } }),
    );
  });
});
