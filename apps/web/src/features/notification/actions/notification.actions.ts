"use server";

import {
  deletePushSubscriptionInputSchema,
  savePushSubscriptionInputSchema,
} from "@turnover/core/notification/schemas/push-subscription.schema";
import notificationService from "@turnover/core/notification/services/notification.service";
import userService from "@turnover/core/user/services/user.service";

export async function savePushSubscription(input: unknown) {
  const parsed = savePushSubscriptionInputSchema.parse(input);
  const user = await userService.requireCurrentUser();
  await notificationService.saveSubscription(user.id, parsed);
}

export async function deletePushSubscription(input: unknown) {
  const parsed = deletePushSubscriptionInputSchema.parse(input);
  const user = await userService.requireCurrentUser();
  await notificationService.deleteSubscription(user.id, parsed);
}
