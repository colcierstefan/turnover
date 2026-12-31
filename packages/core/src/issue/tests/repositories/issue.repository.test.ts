import { describe, expect, it, vi } from "vitest";

import issueRepository from "@turnover/core/issue/repositories/issue.repository";
import prisma from "@turnover/core/lib/db";

vi.mock("@turnover/core/lib/db", () => ({
  default: { issue: { updateMany: vi.fn() } },
}));

describe("IssueRepository", () => {
  it("replaces the appliance only while the issue still has the expected one", async () => {
    await issueRepository.replaceAppliance("issue-1", "appliance-1", null);

    expect(prisma.issue.updateMany).toHaveBeenCalledWith({
      where: { id: "issue-1", applianceId: "appliance-1" },
      data: { applianceId: null },
    });
  });
});
