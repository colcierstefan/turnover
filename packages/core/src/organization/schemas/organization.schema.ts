import { z } from "zod";

const contactPhoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ]{6,20}$/);

export const createOrganizationInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  contactPhone: contactPhoneSchema,
});
export type CreateOrganizationInput = z.infer<
  typeof createOrganizationInputSchema
>;

export const updateContactPhoneInputSchema = z.object({
  contactPhone: contactPhoneSchema,
});
export type UpdateContactPhoneInput = z.infer<
  typeof updateContactPhoneInputSchema
>;

export const inviteManagerInputSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
});
export type InviteManagerInput = z.infer<typeof inviteManagerInputSchema>;

export const removeManagerInputSchema = z.object({
  userId: z.uuid(),
});
export type RemoveManagerInput = z.infer<typeof removeManagerInputSchema>;

export const cancelInvitationInputSchema = z.object({
  invitationId: z.uuid(),
});
export type CancelInvitationInput = z.infer<typeof cancelInvitationInputSchema>;

export const acceptInvitationInputSchema = z.object({
  token: z.string().min(1),
});
export type AcceptInvitationInput = z.infer<typeof acceptInvitationInputSchema>;
