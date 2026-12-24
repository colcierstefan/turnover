import { Suspense } from "react";

import organizationService from "@turnover/core/organization/services/organization.service";

import AppAccountMenu from "@/components/app-account-menu";
import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import Card from "@/components/card";
import PageHeader from "@/components/page-header";
import OrganizationContactPhoneForm from "@/features/organization/components/team/organization-contact-phone-form";
import OrganizationInviteForm from "@/features/organization/components/team/organization-invite-form";
import OrganizationMemberList from "@/features/organization/components/team/organization-member-list";
import OrganizationPendingInvitationList from "@/features/organization/components/team/organization-pending-invitation-list";
import { getInvitationUrl } from "@/features/organization/server/organization-invitation-link.server";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function TeamPage() {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <Team />
    </Suspense>
  );
}

async function Team() {
  const { user, membership } = await getSignedInMembership("/team");
  const { members, pendingInvitations } = await organizationService.getTeam(
    user.id,
  );
  const isOwner = membership.role === "OWNER";
  const text = MANAGER_TEXT[user.language].team;

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3.5 px-4 pt-4 pb-28">
        <PageHeader
          title={text.title}
          action={
            <AppAccountMenu
              userName={user.name ?? user.email}
              language={user.language}
            />
          }
        />
        {isOwner && (
          <Card>
            <OrganizationContactPhoneForm
              contactPhone={membership.organization.contactPhone}
              language={user.language}
            />
          </Card>
        )}
        <Card>
          <OrganizationMemberList
            members={members}
            currentUserId={user.id}
            canRemoveManagers={isOwner}
            language={user.language}
          />
          {isOwner && (
            <OrganizationPendingInvitationList
              invitations={pendingInvitations.map((invitation) => ({
                ...invitation,
                invitationUrl: getInvitationUrl(invitation.token),
              }))}
              language={user.language}
            />
          )}
        </Card>
        {isOwner && (
          <Card tone="accent">
            <h2 className="text-base font-bold">{text.inviteTitle}</h2>
            <OrganizationInviteForm
              organizationName={membership.organization.name}
              language={user.language}
            />
          </Card>
        )}
      </main>
    </>
  );
}
