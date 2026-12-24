"use client";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import ConfirmButton from "@/components/confirm-button";
import { cancelInvitation } from "@/features/organization/actions/organization.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function OrganizationInvitationCancelButton({
  invitation,
  language,
}: Readonly<{
  invitation: { id: string; email: string };
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language];

  return (
    <ConfirmButton
      variant="secondary"
      className="min-h-11 px-3 text-[13px]"
      cancelLabel={text.cancel}
      errorMessage={text.actionFailed}
      confirmMessage={text.team.cancelInviteConfirm(invitation.email)}
      onConfirm={() => cancelInvitation({ invitationId: invitation.id })}
    >
      {text.team.cancelInvite}
    </ConfirmButton>
  );
}
