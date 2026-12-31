import { Suspense } from "react";
import { redirect } from "next/navigation";

import handymanService from "@turnover/core/handyman/services/handyman.service";
import { VISIT_TIME_ZONE } from "@turnover/core/issue/constants/issue.constants";
import issueService from "@turnover/core/issue/services/issue.service";
import { getIssueNextStep } from "@turnover/core/issue/utils/issue-next-step.utils";
import { toZonedIsoDate } from "@turnover/core/utils/date.utils";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import HandymanMessageComposer from "@/features/handyman/components/contact/handyman-message-composer";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { orNotFound } from "@/server/not-found.server";

export default function IssueMessagePage({
  params,
  searchParams,
}: PageProps<"/units/[unitId]/issues/[issueId]/message">) {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <IssueMessage params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function IssueMessage({
  params,
  searchParams,
}: Readonly<PageProps<"/units/[unitId]/issues/[issueId]/message">>) {
  const { unitId, issueId } = await params;
  const { from } = await searchParams;
  const { user } = await getSignedInMembership(
    `/units/${unitId}/issues/${issueId}/message`,
  );
  const issue = await orNotFound(issueService.getIssue(user.id, issueId));
  const issuePath = `/units/${issue.unitId}/issues/${issue.id}`;
  if (issue.status === "RESOLVED") redirect(issuePath);

  const origin =
    from === "today" || from === "issues" || from === "handymen" ? from : null;
  const trade = issue.diagnosis?.trade ?? null;
  const isVisitComing =
    getIssueNextStep(issue, toZonedIsoDate(new Date(), VISIT_TIME_ZONE)) ===
    "WAIT_FOR_VISIT";

  return (
    <>
      <AppTabBar
        language={user.language}
        activeHref={
          origin === "handymen" ? "/handymen" : origin ? "/today" : undefined
        }
      />
      <HandymanMessageComposer
        issueId={issue.id}
        handymen={await handymanService.listHandymen(user.id, trade)}
        preferredTrade={trade}
        isUnderWarranty={issue.appliance?.warrantyStatus === "UNDER_WARRANTY"}
        photoUrls={issue.photos.map(
          (photo) => `${issuePath}/photos/${photo.id}`,
        )}
        back={{
          href: origin ? `${issuePath}?from=${origin}` : issuePath,
          label: issue.unit.name,
        }}
        visitHref={
          isVisitComing
            ? null
            : `${issuePath}?show=visit${origin ? `&from=${origin}` : ""}`
        }
        language={user.language}
      />
    </>
  );
}
