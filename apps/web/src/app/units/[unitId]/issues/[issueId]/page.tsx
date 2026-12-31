import { Suspense } from "react";

import aiUsageService from "@turnover/core/ai-usage/services/ai-usage.service";
import applianceService from "@turnover/core/appliance/services/appliance.service";
import handymanService from "@turnover/core/handyman/services/handyman.service";
import issueService from "@turnover/core/issue/services/issue.service";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import PageHeader from "@/components/page-header";
import StatusChip from "@/components/status-chip";
import HandymanContactCard from "@/features/handyman/components/contact/handyman-contact-card";
import HandymanMessageHistory from "@/features/handyman/components/contact/handyman-message-history";
import IssueDiagnosisCard from "@/features/issue/components/diagnosis/issue-diagnosis-card";
import IssueReporterDetails from "@/features/issue/components/issue/issue-reporter-details";
import IssueRepairCard from "@/features/issue/components/repair/issue-repair-card";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";
import { orNotFound } from "@/server/not-found.server";

export default function IssuePage({
  params,
  searchParams,
}: PageProps<"/units/[unitId]/issues/[issueId]">) {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <Issue params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Issue({
  params,
  searchParams,
}: Readonly<{
  params: PageProps<"/units/[unitId]/issues/[issueId]">["params"];
  searchParams: PageProps<"/units/[unitId]/issues/[issueId]">["searchParams"];
}>) {
  const { unitId, issueId } = await params;
  const isOpenedFromIssues = (await searchParams).from === "issues";
  const { user, membership } = await getSignedInMembership(
    `/units/${unitId}/issues/${issueId}`,
  );
  const issue = await orNotFound(issueService.getIssue(user.id, issueId));
  const trade = issue.diagnosis?.trade ?? null;
  const [appliances, handymen, messages, reachedDiagnosisLimit] =
    await Promise.all([
      applianceService.listAppliances(user.id, issue.unitId),
      handymanService.listHandymen(user.id, trade),
      handymanService.listMessages(user.id, issue.id),
      aiUsageService.getReachedLimit(membership.organizationId, "DIAGNOSIS"),
    ]);
  const text = MANAGER_TEXT[user.language];
  const isResolved = issue.status === "RESOLVED";
  const repairCard = (
    <IssueRepairCard
      issue={issue}
      handymen={handymen}
      lastMessagedHandymanId={
        messages.find((message) => message.handymanId)?.handymanId ?? null
      }
      language={user.language}
    />
  );

  return (
    <>
      <AppTabBar
        language={user.language}
        activeHref={isOpenedFromIssues ? "/issues" : undefined}
      />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3.5 px-4 pt-2 pb-28">
        <PageHeader
          title={text.issue.title}
          back={
            isOpenedFromIssues
              ? { href: "/issues", label: text.header.issues }
              : { href: `/units/${issue.unitId}`, label: issue.unit.name }
          }
        >
          <span className="flex flex-wrap gap-2">
            <StatusChip tone={isResolved ? "accent" : "muted"}>
              {text.issues.statuses[issue.status]}
            </StatusChip>
          </span>
        </PageHeader>
        {isResolved && repairCard}
        <IssueReporterDetails issue={issue} language={user.language} />
        <IssueDiagnosisCard
          issue={issue}
          appliances={appliances}
          isResolved={isResolved}
          reachedDiagnosisLimit={reachedDiagnosisLimit}
          language={user.language}
        />
        {!isResolved && (
          <>
            <HandymanContactCard
              issueId={issue.id}
              handymen={handymen}
              preferredTrade={trade}
              isUnderWarranty={
                issue.appliance?.warrantyStatus === "UNDER_WARRANTY"
              }
              photoUrls={issue.photos.map(
                (photo) =>
                  `/units/${issue.unitId}/issues/${issue.id}/photos/${photo.id}`,
              )}
              language={user.language}
            />
            {repairCard}
          </>
        )}
        <HandymanMessageHistory messages={messages} language={user.language} />
      </main>
    </>
  );
}
