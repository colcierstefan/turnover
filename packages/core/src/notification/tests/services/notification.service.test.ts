import { beforeEach, describe, expect, it, vi } from "vitest";
import { WebPushError } from "web-push";

import logger from "@turnover/core/lib/logger";
import { sendNotification } from "@turnover/core/lib/web-push";
import pushSubscriptionRepository from "@turnover/core/notification/repositories/push-subscription.repository";
import notificationService from "@turnover/core/notification/services/notification.service";

vi.mock("@turnover/core/lib/logger", () => ({ default: { error: vi.fn() } }));
vi.mock("@turnover/core/lib/web-push", () => ({ sendNotification: vi.fn() }));
vi.mock(
  "@turnover/core/notification/repositories/push-subscription.repository",
  () => ({
    default: {
      upsertByEndpoint: vi.fn(),
      listByOrganizationId: vi.fn(),
      deleteByUserIdAndEndpoint: vi.fn(),
      delete: vi.fn(),
    },
  }),
);

type Subscriptions = Awaited<
  ReturnType<typeof pushSubscriptionRepository.listByOrganizationId>
>;

const buildSubscription = (
  id: string,
  userId: string,
  language: "EN" | "RO" | null,
) => ({
  id,
  userId,
  endpoint: `https://push.example.com/${id}`,
  p256dh: `p256dh-${id}`,
  auth: `auth-${id}`,
  createdAt: new Date("2026-11-01T00:00:00Z"),
  user: { language },
});

const issue = {
  id: "issue-1",
  unitId: "unit-1",
  organizationId: "org-1",
  unitName: "Unit 3",
  description: "The washing machine does not drain.",
  isEmergency: false,
  reporterLanguage: "RO" as const,
  likelyCause: "A blocked drain pump filter.",
};

const sentNotifications = () =>
  vi.mocked(sendNotification).mock.calls.map(([subscription, payload]) => ({
    endpoint: subscription.endpoint,
    notification: JSON.parse(String(payload)),
  }));

describe("notificationService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("notifyNewIssue", () => {
    it("sends to every subscription of the organization except the reporting manager's", async () => {
      vi.mocked(
        pushSubscriptionRepository.listByOrganizationId,
      ).mockResolvedValue([
        buildSubscription("sub-1", "user-1", "EN"),
        buildSubscription("sub-2", "user-1", "EN"),
        buildSubscription("sub-3", "user-2", "EN"),
      ] as Subscriptions);

      await notificationService.notifyNewIssue(issue, "user-2");

      expect(
        pushSubscriptionRepository.listByOrganizationId,
      ).toHaveBeenCalledWith("org-1");
      expect(sentNotifications().map(({ endpoint }) => endpoint)).toEqual([
        "https://push.example.com/sub-1",
        "https://push.example.com/sub-2",
      ]);
      expect(sendNotification).toHaveBeenCalledWith(
        {
          endpoint: "https://push.example.com/sub-1",
          keys: { p256dh: "p256dh-sub-1", auth: "auth-sub-1" },
        },
        expect.any(String),
      );
    });

    it("writes the unit, the problem and the likely cause in each manager's language", async () => {
      vi.mocked(
        pushSubscriptionRepository.listByOrganizationId,
      ).mockResolvedValue([
        buildSubscription("sub-1", "user-1", "EN"),
        buildSubscription("sub-2", "user-2", "RO"),
      ] as Subscriptions);

      await notificationService.notifyNewIssue(issue, null);

      expect(
        sentNotifications().map(({ notification }) => notification),
      ).toEqual([
        {
          title: "Unit 3: new issue",
          body: "The washing machine does not drain.\nLikely cause: A blocked drain pump filter.",
          url: "/units/unit-1/issues/issue-1",
          requireInteraction: false,
        },
        {
          title: "Unit 3: problemă nouă",
          body: "The washing machine does not drain.\nCauza probabilă: A blocked drain pump filter.",
          url: "/units/unit-1/issues/issue-1",
          requireInteraction: false,
        },
      ]);
    });

    it("uses the reporter's language for a manager who has not chosen one", async () => {
      vi.mocked(
        pushSubscriptionRepository.listByOrganizationId,
      ).mockResolvedValue([
        buildSubscription("sub-1", "user-1", null),
      ] as Subscriptions);

      await notificationService.notifyNewIssue(issue, null);

      expect(sentNotifications()[0].notification.title).toBe(
        "Unit 3: problemă nouă",
      );
    });

    it("starts the title with Emergency and keeps it on screen for an emergency", async () => {
      vi.mocked(
        pushSubscriptionRepository.listByOrganizationId,
      ).mockResolvedValue([
        buildSubscription("sub-1", "user-1", "EN"),
      ] as Subscriptions);

      await notificationService.notifyNewIssue(
        { ...issue, isEmergency: true },
        null,
      );

      expect(sentNotifications()[0].notification).toMatchObject({
        title: "Emergency: Unit 3",
        requireInteraction: true,
      });
    });

    it("sends only the shortened problem when the diagnosis failed", async () => {
      vi.mocked(
        pushSubscriptionRepository.listByOrganizationId,
      ).mockResolvedValue([
        buildSubscription("sub-1", "user-1", "EN"),
      ] as Subscriptions);

      await notificationService.notifyNewIssue(
        { ...issue, description: `${"a".repeat(119)} bbb`, likelyCause: null },
        null,
      );

      expect(sentNotifications()[0].notification.body).toBe(
        `${"a".repeat(119)}…`,
      );
    });

    it.each([404, 410])(
      "deletes a subscription the push service reports as expired with %i",
      async (statusCode) => {
        vi.mocked(
          pushSubscriptionRepository.listByOrganizationId,
        ).mockResolvedValue([
          buildSubscription("sub-1", "user-1", "EN"),
          buildSubscription("sub-2", "user-2", "EN"),
        ] as Subscriptions);
        vi.mocked(sendNotification).mockRejectedValueOnce(
          new WebPushError(
            "Gone",
            statusCode,
            {},
            "",
            "https://push.example.com/sub-1",
          ),
        );

        await notificationService.notifyNewIssue(issue, null);

        expect(
          pushSubscriptionRepository.delete,
        ).toHaveBeenCalledExactlyOnceWith("sub-1");
        expect(sendNotification).toHaveBeenCalledTimes(2);
        expect(logger.error).not.toHaveBeenCalled();
      },
    );

    it("keeps the subscription and logs when the push service fails otherwise", async () => {
      vi.mocked(
        pushSubscriptionRepository.listByOrganizationId,
      ).mockResolvedValue([
        buildSubscription("sub-1", "user-1", "EN"),
      ] as Subscriptions);
      vi.mocked(sendNotification).mockRejectedValueOnce(
        new WebPushError(
          "Server error",
          500,
          {},
          "",
          "https://push.example.com/sub-1",
        ),
      );

      await notificationService.notifyNewIssue(issue, null);

      expect(pushSubscriptionRepository.delete).not.toHaveBeenCalled();
      expect(logger.error).toHaveBeenCalledOnce();
    });
  });

  describe("saveSubscription", () => {
    it("saves the device's subscription for the signed-in manager by endpoint", async () => {
      await notificationService.saveSubscription("user-1", {
        endpoint: "https://push.example.com/sub-1",
        keys: { p256dh: "key", auth: "secret" },
      });

      expect(pushSubscriptionRepository.upsertByEndpoint).toHaveBeenCalledWith({
        userId: "user-1",
        endpoint: "https://push.example.com/sub-1",
        p256dh: "key",
        auth: "secret",
      });
    });
  });

  describe("deleteSubscription", () => {
    it("deletes only the signed-in manager's subscription for that endpoint", async () => {
      await notificationService.deleteSubscription("user-1", {
        endpoint: "https://push.example.com/sub-1",
      });

      expect(
        pushSubscriptionRepository.deleteByUserIdAndEndpoint,
      ).toHaveBeenCalledWith("user-1", "https://push.example.com/sub-1");
    });
  });
});
