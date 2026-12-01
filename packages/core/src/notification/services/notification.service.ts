import "server-only";

import { WebPushError } from "web-push";

import logger from "@turnover/core/lib/logger";
import { sendNotification } from "@turnover/core/lib/web-push";
import { NOTIFICATION_TEXT } from "@turnover/core/notification/constants/notification-text.constants";
import pushSubscriptionRepository from "@turnover/core/notification/repositories/push-subscription.repository";
import type {
  DeletePushSubscriptionInput,
  SavePushSubscriptionInput,
} from "@turnover/core/notification/schemas/push-subscription.schema";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

type NewIssue = Readonly<{
  id: string;
  unitId: string;
  organizationId: string;
  unitName: string;
  description: string;
  isEmergency: boolean;
  reporterLanguage: UserLanguage;
  likelyCause: string | null;
}>;

const DESCRIPTION_MAX_LENGTH = 120;
const EXPIRED_SUBSCRIPTION_STATUS_CODES = [404, 410];

class NotificationService {
  saveSubscription(userId: string, input: SavePushSubscriptionInput) {
    return pushSubscriptionRepository.upsertByEndpoint({
      userId,
      endpoint: input.endpoint,
      p256dh: input.keys.p256dh,
      auth: input.keys.auth,
    });
  }

  deleteSubscription(userId: string, input: DeletePushSubscriptionInput) {
    return pushSubscriptionRepository.deleteByUserIdAndEndpoint(
      userId,
      input.endpoint,
    );
  }

  async notifyNewIssue(issue: NewIssue, reportingManagerId: string | null) {
    const subscriptions = await pushSubscriptionRepository.listByOrganizationId(
      issue.organizationId,
    );
    await Promise.all(
      subscriptions
        .filter((subscription) => subscription.userId !== reportingManagerId)
        .map((subscription) =>
          send(
            subscription,
            buildNewIssueNotification(
              issue,
              subscription.user.language ?? issue.reporterLanguage,
            ),
          ),
        ),
    );
  }
}

const buildNewIssueNotification = (issue: NewIssue, language: UserLanguage) => {
  const text = NOTIFICATION_TEXT[language];
  const description =
    issue.description.length > DESCRIPTION_MAX_LENGTH
      ? `${issue.description.slice(0, DESCRIPTION_MAX_LENGTH).trimEnd()}…`
      : issue.description;
  return {
    title: issue.isEmergency
      ? text.emergencyTitle(issue.unitName)
      : text.newIssueTitle(issue.unitName),
    body: issue.likelyCause
      ? `${description}\n${text.likelyCause}: ${issue.likelyCause}`
      : description,
    url: `/units/${issue.unitId}/issues/${issue.id}`,
    requireInteraction: issue.isEmergency,
  };
};

const send = async (
  subscription: Readonly<{
    id: string;
    endpoint: string;
    p256dh: string;
    auth: string;
  }>,
  notification: ReturnType<typeof buildNewIssueNotification>,
) => {
  try {
    await sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: { p256dh: subscription.p256dh, auth: subscription.auth },
      },
      JSON.stringify(notification),
    );
  } catch (error) {
    if (
      error instanceof WebPushError &&
      EXPIRED_SUBSCRIPTION_STATUS_CODES.includes(error.statusCode)
    ) {
      await pushSubscriptionRepository.delete(subscription.id);
      return;
    }
    logger.error(
      { err: error, pushSubscriptionId: subscription.id },
      "Push notification failed",
    );
  }
};

const notificationService = new NotificationService();
export default notificationService;
