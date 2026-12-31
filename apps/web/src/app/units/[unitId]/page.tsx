import { Suspense } from "react";
import Link from "next/link";

import applianceService from "@turnover/core/appliance/services/appliance.service";
import documentService from "@turnover/core/appliance/services/document.service";
import issueService from "@turnover/core/issue/services/issue.service";
import unitService from "@turnover/core/unit/services/unit.service";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import { BUTTON_CLASSES } from "@/components/button.constants";
import Card from "@/components/card";
import FoldedSection from "@/components/folded-section";
import PageSceneHeader from "@/components/page-scene-header";
import ApplianceTiles from "@/features/appliance/components/appliance/appliance-tiles";
import DocumentUnreviewedList from "@/features/appliance/components/document/document-unreviewed-list";
import IssueOpenList from "@/features/issue/components/issue/issue-open-list";
import IssueRepairHistory from "@/features/issue/components/repair/issue-repair-history";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import UnitDeleteButton from "@/features/unit/components/unit/unit-delete-button";
import UnitEditForm from "@/features/unit/components/unit/unit-edit-form";
import UnitKitchen from "@/features/unit/components/unit/unit-kitchen";
import UnitReportLink from "@/features/unit/components/unit/unit-report-link";
import {
  createReportQrSvg,
  getReportUrl,
} from "@/features/unit/server/unit-report-link.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";
import { orNotFound } from "@/server/not-found.server";

const OPEN_ISSUES_SHOWN = 3;

export default function UnitPage({ params }: PageProps<"/units/[unitId]">) {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <Unit params={params} />
    </Suspense>
  );
}

async function Unit({
  params,
}: Readonly<{ params: PageProps<"/units/[unitId]">["params"] }>) {
  const { unitId } = await params;
  const { user } = await getSignedInMembership(`/units/${unitId}`);
  const unit = await orNotFound(unitService.getUnit(user.id, unitId));
  const reportUrl = getReportUrl(unit.reportToken);
  const [
    qrSvg,
    appliances,
    unreviewedDocuments,
    contents,
    openIssues,
    issueCount,
    repairHistory,
  ] = await Promise.all([
    createReportQrSvg(reportUrl),
    applianceService.listAppliances(user.id, unitId),
    documentService.listUnreviewedDocuments(user.id, unitId),
    applianceService.countUnitContents(user.id, unitId),
    issueService.listOpenIssues(user.id, unitId),
    issueService.countIssues(user.id, unitId),
    issueService.getUnitRepairHistory(user.id, unitId),
  ]);
  const {
    locale,
    unit: text,
    units: unitsText,
    repair: repairText,
    reportLink: reportLinkText,
  } = MANAGER_TEXT[user.language];
  const ronFormat = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    trailingZeroDisplay: "stripIfInteger",
  });

  const formatRon = (amount: number) =>
    repairText.amountRon(ronFormat.format(amount));
  const drawnAppliances = appliances.map((appliance) => ({
    ...appliance,
    hasProblem: openIssues.some(
      ({ applianceId }) => applianceId === appliance.id,
    ),
  }));

  return (
    <>
      <AppTabBar language={user.language} />
      <PageSceneHeader
        back={{ href: "/units", label: unitsText.title }}
        floor="thin"
      >
        <h1 className="mt-2 text-headline text-balance break-words">
          {unit.name}
        </h1>
        <p className="mt-1.5 text-[15px] break-words text-accent-muted">
          {unit.address}
        </p>
        <UnitKitchen
          appliances={drawnAppliances}
          slotCount={5}
          className="mt-5 -mr-4 mb-1.5 ml-auto w-[300px] text-[#2f6a5a] sm:mr-0"
        />
      </PageSceneHeader>
      <main className="relative flex-1 bg-background">
        <div className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 pt-5 pb-28">
          <section className="flex flex-col gap-3">
            <h2 className="text-title">
              {text.openIssuesCount(openIssues.length)}
            </h2>
            {openIssues.length > 0 && (
              <IssueOpenList
                issues={openIssues.slice(0, OPEN_ISSUES_SHOWN)}
                language={user.language}
              />
            )}
            {openIssues.length > OPEN_ISSUES_SHOWN && (
              <Link
                href={`/issues?unit=${unit.id}`}
                className="flex min-h-11 items-center justify-center text-[15px] font-semibold text-accent"
              >
                {text.seeAllOpenIssues(openIssues.length)}
              </Link>
            )}
            <Link
              href={`/units/${unit.id}/issues/new`}
              className={BUTTON_CLASSES.secondary}
            >
              {text.reportIssue}
            </Link>
          </section>
          {unreviewedDocuments.length > 0 && (
            <Card title={text.waitingForReviewTitle}>
              <DocumentUnreviewedList
                unitId={unit.id}
                documents={unreviewedDocuments}
                language={user.language}
              />
            </Card>
          )}
          <section className="flex flex-col gap-3">
            <h2 className="text-title">{text.appliancesTitle}</h2>
            <ApplianceTiles
              unitId={unit.id}
              appliances={drawnAppliances}
              language={user.language}
            />
          </section>
          <div className="border-b border-line">
            <FoldedSection
              title={text.repairsThisYear}
              note={formatRon(repairHistory.totalCostRonThisYear)}
            >
              <p className="flex justify-between gap-3 text-[15px] text-muted">
                {text.repairsAllTime}
                <span className="tabular-nums">
                  {formatRon(repairHistory.totalCostRonAllTime)}
                </span>
              </p>
              <IssueRepairHistory
                repairs={repairHistory.repairs}
                isApplianceShown
                language={user.language}
              />
            </FoldedSection>
            <FoldedSection
              title={reportLinkText.title}
              note={reportLinkText.share}
            >
              <UnitReportLink
                unit={unit}
                reportUrl={reportUrl}
                qrSvg={qrSvg}
                language={user.language}
              />
            </FoldedSection>
            <FoldedSection title={text.detailsTitle}>
              <UnitEditForm unit={unit} language={user.language} />
              <UnitDeleteButton
                unit={unit}
                applianceCount={contents.applianceCount}
                documentCount={contents.documentCount}
                issueCount={issueCount}
                language={user.language}
              />
            </FoldedSection>
          </div>
        </div>
      </main>
    </>
  );
}
