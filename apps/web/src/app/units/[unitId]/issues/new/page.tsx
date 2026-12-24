import { Suspense } from "react";

import applianceService from "@turnover/core/appliance/services/appliance.service";
import unitService from "@turnover/core/unit/services/unit.service";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import PageHeader from "@/components/page-header";
import IssueNewForm from "@/features/issue/components/issue/issue-new-form";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";
import { orNotFound } from "@/server/not-found.server";

export default function NewIssuePage({
  params,
}: PageProps<"/units/[unitId]/issues/new">) {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <NewIssue params={params} />
    </Suspense>
  );
}

async function NewIssue({
  params,
}: Readonly<{ params: PageProps<"/units/[unitId]/issues/new">["params"] }>) {
  const { unitId } = await params;
  const { user } = await getSignedInMembership(`/units/${unitId}/issues/new`);
  const [unit, appliances] = await orNotFound(
    Promise.all([
      unitService.getUnit(user.id, unitId),
      applianceService.listAppliances(user.id, unitId),
    ]),
  );
  const text = MANAGER_TEXT[user.language];

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 pt-2 pb-28">
        <PageHeader
          title={text.newIssue.title}
          back={{ href: `/units/${unit.id}`, label: unit.name }}
        >
          <p className="text-[13px] leading-[18px] text-muted">
            {text.newIssue.intro}
          </p>
        </PageHeader>
        <IssueNewForm
          unitId={unit.id}
          appliances={appliances}
          language={user.language}
        />
      </main>
    </>
  );
}
