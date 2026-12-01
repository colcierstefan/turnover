import { z } from "zod";

export const savePushSubscriptionInputSchema = z.object({
  endpoint: z.url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});
export type SavePushSubscriptionInput = z.infer<
  typeof savePushSubscriptionInputSchema
>;

export const deletePushSubscriptionInputSchema = z.object({
  endpoint: z.url(),
});
export type DeletePushSubscriptionInput = z.infer<
  typeof deletePushSubscriptionInputSchema
>;
