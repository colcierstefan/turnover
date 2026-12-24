import { Suspense } from "react";
import Link from "next/link";

import applianceService from "@turnover/core/appliance/services/appliance.service";
import documentService from "@turnover/core/appliance/services/document.service";
import issueService from "@turnover/core/issue/services/issue.service";
import unitService from "@turnover/core/unit/services/unit.service";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import Card from "@/components/card";
import PageHeader from "@/components/page-header";
import StatTile from "@/components/stat-tile";
import ApplianceList from "@/features/appliance/components/appliance/appliance-list";
import DocumentUnreviewedList from "@/features/appliance/components/document/document-unreviewed-list";
import IssueOpenList from "@/features/issue/components/issue/issue-open-list";
import IssueRepairList from "@/features/issue/components/repair/issue-repair-list";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import UnitDeleteButton from "@/features/unit/components/unit/unit-delete-button";
import UnitEditForm from "@/features/unit/components/unit/unit-edit-form";
import UnitReportLinkCard from "@/features/unit/components/unit/unit-report-link-card";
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
    repair: repairText,
  } = MANAGER_TEXT[user.language];
  const ronFormat = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    trailingZeroDisplay: "stripIfInteger",
  });

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-2 pb-44">
        <PageHeader
          title={unit.name}
          back={{ href: "/units", label: text.allUnits }}
        >
          <p className="text-[13px] text-muted">{unit.address}</p>
        </PageHeader>
        <div className="grid grid-cols-3 gap-2.5">
          <StatTile
            value={String(openIssues.length)}
            label={text.openIssuesTitle}
            isAlert={openIssues.length > 0}
          />
          <StatTile
            value={repairText.amountRon(
              ronFormat.format(repairHistory.totalCostRonThisYear),
            )}
            label={text.repairsThisYear}
          />
          <StatTile
            value={repairText.amountRon(
              ronFormat.format(repairHistory.totalCostRonAllTime),
            )}
            label={text.repairsAllTime}
          />
        </div>
        <section className="flex flex-col gap-3">
          <h2 className="text-[17px] font-bold">{text.openIssuesTitle}</h2>
          <IssueOpenList
            issues={openIssues.slice(0, OPEN_ISSUES_SHOWN)}
            language={user.language}
          />
          {openIssues.length > OPEN_ISSUES_SHOWN && (
            <Link
              href={`/issues?unit=${unit.id}`}
              className="flex min-h-11 items-center justify-center text-[15px] font-semibold text-accent-strong"
            >
              {text.seeAllOpenIssues(openIssues.length)}
            </Link>
          )}
          <Link
            href={`/units/${unit.id}/issues/new`}
            className="inline-flex min-h-12 items-center justify-center rounded-xl border-[1.5px] border-line-strong bg-surface px-5 text-[15px] font-semibold"
          >
            {text.reportIssue}
          </Link>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="text-[17px] font-bold">{text.appliancesTitle}</h2>
          <ApplianceList
            unitId={unit.id}
            appliances={appliances}
            language={user.language}
          />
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
          <h2 className="text-[17px] font-bold">{repairText.historyTitle}</h2>
          <IssueRepairList
            repairs={repairHistory.repairs}
            showUnit={false}
            language={user.language}
          />
        </section>
        <UnitReportLinkCard
          unit={unit}
          reportUrl={reportUrl}
          qrSvg={qrSvg}
          language={user.language}
        />
        <Card title={text.detailsTitle}>
          <UnitEditForm unit={unit} language={user.language} />
        </Card>
        <UnitDeleteButton
          unit={unit}
          applianceCount={contents.applianceCount}
          documentCount={contents.documentCount}
          issueCount={issueCount}
          language={user.language}
        />
      </main>
      <Link
        href={`/units/${unit.id}/appliances/new`}
        className="fixed right-[max(1rem,calc(50vw-13rem))] bottom-[calc(84px+env(safe-area-inset-bottom))] z-10 flex h-[52px] items-center gap-2 rounded-full bg-accent px-5 text-[15px] font-semibold text-white shadow-[0_4px_14px_rgba(20,89,74,0.28)]"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
        </svg>
        {text.addAppliance}
      </Link>
    </>
  );
}
