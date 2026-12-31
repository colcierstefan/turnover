import { handleChatStream } from "@mastra/ai-sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";

import issueChatService from "@turnover/core/agents/issue-chat/services/issue-chat.service";
import aiUsageService from "@turnover/core/ai-usage/services/ai-usage.service";
import { TooManyRequestsError } from "@turnover/core/lib/errors";
import organizationService from "@turnover/core/organization/services/organization.service";

vi.mock("@mastra/ai-sdk", () => ({ handleChatStream: vi.fn() }));
vi.mock("@turnover/core/agents/mastra", () => ({ default: {} }));
vi.mock("@turnover/core/agents/issue-chat/issue-chat.agent", () => ({
  ISSUE_CHAT_AGENT_ID: "issue-chat",
}));
vi.mock("@turnover/core/ai-usage/services/ai-usage.service", () => ({
  default: { takeUse: vi.fn() },
}));
vi.mock("@turnover/core/lib/logger", () => ({ default: { error: vi.fn() } }));
vi.mock("@turnover/core/organization/services/organization.service", () => ({
  default: { requireMembership: vi.fn() },
}));

const manager = { id: "user-1", language: "EN" as const };

describe("IssueChatService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(organizationService.requireMembership).mockResolvedValue({
      organizationId: "org-1",
    } as Awaited<ReturnType<typeof organizationService.requireMembership>>);
    vi.mocked(handleChatStream).mockResolvedValue(new ReadableStream());
  });

  it("takes one chat use of the manager's organization and answers", async () => {
    vi.mocked(aiUsageService.takeUse).mockResolvedValue(null);

    await issueChatService.streamReply(manager, []);

    expect(aiUsageService.takeUse).toHaveBeenCalledExactlyOnceWith(
      "org-1",
      "CHAT",
    );
    expect(handleChatStream).toHaveBeenCalledOnce();
  });

  it("refuses to call the model when the monthly limit is reached", async () => {
    vi.mocked(aiUsageService.takeUse).mockResolvedValue({
      availableAgainOn: "2027-01-01",
    });

    await expect(issueChatService.streamReply(manager, [])).rejects.toThrow(
      TooManyRequestsError,
    );
    expect(handleChatStream).not.toHaveBeenCalled();
  });
});
