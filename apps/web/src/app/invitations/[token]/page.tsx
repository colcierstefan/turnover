import { Suspense } from "react";

import organizationService from "@turnover/core/organization/services/organization.service";

import AppBrand from "@/components/app-brand";
import Card from "@/components/card";
import OrganizationInvitationAcceptForm from "@/features/organization/components/invitation/organization-invitation-accept-form";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";
import { getSignedInUser } from "@/features/user/server/user-session.server";

export default function InvitationPage({
  params,
}: PageProps<"/invitations/[token]">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-7 px-5 pt-12 pb-7">
      <AppBrand />
      <Suspense fallback={<p className="text-muted">…</p>}>
        <Invitation params={params} />
      </Suspense>
    </main>
  );
}

async function Invitation({
  params,
}: Readonly<{ params: PageProps<"/invitations/[token]">["params"] }>) {
  const { token } = await params;
  const user = await getSignedInUser(`/invitations/${token}`);
  const invitation = await organizationService.getInvitation(token);
  const text = MANAGER_TEXT[user.language].invitation;

  const notice = !invitation
    ? text.invalid
    : invitation.status === "ACCEPTED"
      ? text.used
      : invitation.status === "EXPIRED"
        ? text.expired
        : null;

  if (!invitation || notice) {
    return (
      <Card>
        <p className="text-[15px] leading-[22px]">{notice}</p>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Card tone="accent">
        <p className="text-[17px] leading-6">
          {text.invitedBefore}{" "}
          <strong className="font-semibold">
            {invitation.organizationName}
          </strong>{" "}
          {text.invitedAfter}
        </p>
        {user.email.toLowerCase() !== invitation.email ? (
          <p className="text-[15px] leading-[22px] text-foreground-soft">
            {text.otherAccount(invitation.email, user.email)}
          </p>
        ) : !user.isEmailVerified ? (
          <p className="text-[15px] leading-[22px] text-foreground-soft">
            {text.verifyEmail(user.email)}
          </p>
        ) : (
          <OrganizationInvitationAcceptForm
            token={token}
            language={user.language}
          />
        )}
      </Card>
      <a
        href="/auth/logout"
        className="flex min-h-11 items-center justify-center text-sm font-semibold text-accent-strong"
      >
        {text.logOutForOtherAccount}
      </a>
    </div>
  );
}
