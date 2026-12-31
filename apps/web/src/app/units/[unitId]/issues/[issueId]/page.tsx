import { Suspense } from "react";
import Link from "next/link";

import aiUsageService from "@turnover/core/ai-usage/services/ai-usage.service";
import applianceService from "@turnover/core/appliance/services/appliance.service";
import handymanService from "@turnover/core/handyman/services/handyman.service";
import { VISIT_TIME_ZONE } from "@turnover/core/issue/constants/issue.constants";
import issueService from "@turnover/core/issue/services/issue.service";
import { sumCostRanges } from "@turnover/core/issue/utils/cost-range.utils";
import { getIssueNextStep } from "@turnover/core/issue/utils/issue-next-step.utils";
import { toIsoDate, toZonedIsoDate } from "@turnover/core/utils/date.utils";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import { BUTTON_CLASSES } from "@/components/button.constants";
import FoldedSection from "@/components/folded-section";
import HandymanMessageHistory from "@/features/handyman/components/contact/handyman-message-history";
import IssueApplianceDetails from "@/features/issue/components/diagnosis/issue-appliance-details";
import IssueCostEstimate from "@/features/issue/components/diagnosis/issue-cost-estimate";
import IssueDiagnosisDetails from "@/features/issue/components/diagnosis/issue-diagnosis-details";
import IssuePriceRange from "@/features/issue/components/diagnosis/issue-price-range";
import IssueHeader from "@/features/issue/components/issue/issue-header";
import IssueMainAction from "@/features/issue/components/issue/issue-main-action";
import IssueProgress from "@/features/issue/components/issue/issue-progress";
import IssueReporterDetails from "@/features/issue/components/issue/issue-reporter-details";
import IssueStepList from "@/features/issue/components/issue/issue-step-list";
import IssueCloseForm from "@/features/issue/components/repair/issue-close-form";
import IssueClosedCard from "@/features/issue/components/repair/issue-closed-card";
import IssueScheduleForm from "@/features/issue/components/repair/issue-schedule-form";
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
}: Readonly<PageProps<"/units/[unitId]/issues/[issueId]">>) {
  const { unitId, issueId } = await params;
  const { from, show } = await searchParams;
  const { user, membership } = await getSignedInMembership(
    `/units/${unitId}/issues/${issueId}`,
  );
  const issue = await orNotFound(issueService.getIssue(user.id, issueId));
  const [appliances, handymen, messages, reachedDiagnosisLimit] =
    await Promise.all([
      applianceService.listAppliances(user.id, issue.unitId),
      handymanService.listHandymen(user.id, issue.diagnosis?.trade ?? null),
      handymanService.listMessages(user.id, issue.id),
      aiUsageService.getReachedLimit(membership.organizationId, "DIAGNOSIS"),
    ]);
  const {
    locale,
    header: headerText,
    issue: text,
    issues: issuesText,
    repair: repairText,
    appliance: applianceText,
    handymanContact: contactText,
  } = MANAGER_TEXT[user.language];
  const origin =
    from === "today" || from === "issues" || from === "handymen" ? from : null;
  const isResolved = issue.status === "RESOLVED";
  const { appliance, diagnosis } = issue;
  const today = toZonedIsoDate(new Date(), VISIT_TIME_ZONE);
  const nextStep = getIssueNextStep(issue, today);
  const visitDate = issue.status === "SCHEDULED" ? issue.scheduledFor : null;
  const lastMessagedHandymanId =
    messages.find((message) => message.handymanId)?.handymanId ?? null;
  const messageHref = `/units/${issue.unitId}/issues/${issue.id}/message${origin ? `?from=${origin}` : ""}`;
  const areStepsUnfolded = issue.emergencyType !== null && !isResolved;
  const repairEstimateRon =
    diagnosis &&
    sumCostRanges([diagnosis.partCostRon, diagnosis.labourCostRon]);
  const visitDateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });

  return (
    <>
      <AppTabBar
        language={user.language}
        activeHref={
          origin === "handymen" ? "/handymen" : origin ? "/today" : undefined
        }
      />
      <main className="flex flex-1 flex-col pb-28">
        <IssueHeader
          issue={issue}
          back={
            origin === "today"
              ? { href: "/today", label: headerText.today }
              : origin === "issues"
                ? { href: "/issues", label: issuesText.title }
                : origin === "handymen"
                  ? { href: "/handymen", label: headerText.handymen }
                  : { href: `/units/${issue.unitId}`, label: issue.unit.name }
          }
          language={user.language}
        />
        <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 pt-5">
          {origin && (
            <p className="text-[15px] font-semibold break-words">
              {issue.unit.name}
            </p>
          )}
          {isResolved ? (
            <IssueClosedCard
              issue={issue}
              handymen={handymen}
              language={user.language}
            />
          ) : (
            <>
              {areStepsUnfolded && diagnosis && (
                <section className="flex flex-col gap-2.5">
                  <h2 className="text-title">{text.nextStepsTitle}</h2>
                  <IssueStepList steps={diagnosis.nextSteps} />
                </section>
              )}
              <IssueProgress
                status={issue.status}
                isDiagnosed={diagnosis !== null}
                language={user.language}
              />
              {diagnosis && (
                <IssuePriceRange
                  diagnosis={diagnosis}
                  language={user.language}
                />
              )}
              <IssueMainAction
                issue={issue}
                nextStep={nextStep}
                handymanName={
                  handymen.find(({ id }) => id === lastMessagedHandymanId)
                    ?.name ?? null
                }
                messageHref={messageHref}
                openedSection={typeof show === "string" ? show : undefined}
                reachedDiagnosisLimit={reachedDiagnosisLimit}
                language={user.language}
              />
            </>
          )}
          <div className="border-b border-line">
            {(diagnosis || (!isResolved && nextStep !== "DIAGNOSE")) && (
              <FoldedSection
                title={areStepsUnfolded ? text.diagnosisTitle : text.stepsTitle}
                note={
                  diagnosis && !areStepsUnfolded
                    ? text.stepCount(diagnosis.nextSteps.length)
                    : undefined
                }
                sectionName="steps"
              >
                <IssueDiagnosisDetails
                  issue={issue}
                  areStepsShown={!areStepsUnfolded}
                  isResolved={isResolved}
                  reachedDiagnosisLimit={reachedDiagnosisLimit}
                  language={user.language}
                />
              </FoldedSection>
            )}
            <FoldedSection
              title={text.applianceLabel}
              note={
                appliance
                  ? applianceText.categories[appliance.category]
                  : text.noAppliance
              }
            >
              <IssueApplianceDetails
                issue={issue}
                appliances={appliances}
                isResolved={isResolved}
                language={user.language}
              />
            </FoldedSection>
            {diagnosis &&
              (repairEstimateRon || diagnosis.newApplianceCostRon) && (
                <FoldedSection title={text.estimateTitle}>
                  <IssueCostEstimate
                    partCostRon={diagnosis.partCostRon}
                    labourCostRon={diagnosis.labourCostRon}
                    newApplianceCostRon={diagnosis.newApplianceCostRon}
                    language={user.language}
                  />
                </FoldedSection>
              )}
            <FoldedSection
              title={text.reportTitle}
              note={
                issue.photos.length > 0
                  ? text.photoCount(issue.photos.length)
                  : undefined
              }
            >
              <IssueReporterDetails issue={issue} language={user.language} />
            </FoldedSection>
            {(!isResolved || messages.length > 0) && (
              <FoldedSection
                title={
                  isResolved ? contactText.historyTitle : contactText.title
                }
              >
                {!isResolved && (
                  <Link href={messageHref} className={BUTTON_CLASSES.secondary}>
                    {contactText.writeMessage}
                  </Link>
                )}
                {messages.length > 0 && (
                  <HandymanMessageHistory
                    messages={messages}
                    language={user.language}
                  />
                )}
              </FoldedSection>
            )}
            {!isResolved && (
              <>
                <FoldedSection
                  key={`${visitDate?.toISOString()} ${issue.scheduledTime}`}
                  title={repairText.visitTitle}
                  note={
                    visitDate
                      ? visitDateFormat.format(visitDate)
                      : repairText.visitNotSet
                  }
                  sectionName="visit"
                >
                  <IssueScheduleForm
                    issueId={issue.id}
                    scheduledFor={
                      visitDate && nextStep === "WAIT_FOR_VISIT"
                        ? toIsoDate(visitDate)
                        : null
                    }
                    scheduledTime={
                      nextStep === "WAIT_FOR_VISIT" ? issue.scheduledTime : null
                    }
                    today={today}
                    language={user.language}
                  />
                </FoldedSection>
                <FoldedSection
                  title={repairText.closeTitle}
                  sectionName="close"
                >
                  <IssueCloseForm
                    issueId={issue.id}
                    applianceName={
                      appliance && !appliance.retiredAt
                        ? [
                            applianceText.categories[appliance.category],
                            appliance.brand,
                            appliance.model,
                          ]
                            .filter(Boolean)
                            .join(" ")
                        : null
                    }
                    repairEstimateRon={repairEstimateRon}
                    newApplianceEstimateRon={
                      diagnosis?.newApplianceCostRon ?? null
                    }
                    handymen={handymen}
                    lastMessagedHandymanId={lastMessagedHandymanId}
                    language={user.language}
                  />
                </FoldedSection>
              </>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
