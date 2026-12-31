import { Suspense } from "react";
import { connection } from "next/server";

import { ISSUE_REPORT_TEXT } from "@turnover/core/issue/constants/issue-report-text.constants";
import issueService from "@turnover/core/issue/services/issue.service";
import unitService from "@turnover/core/unit/services/unit.service";

import AppDocumentLanguage from "@/components/app-document-language";
import ApplianceDrawing from "@/features/appliance/components/appliance/appliance-drawing";
import IssueReportFlow from "@/features/issue/components/report/issue-report-flow";
import IssueReportHeader from "@/features/issue/components/report/issue-report-header";
import IssueReportLanguageSwitch from "@/features/issue/components/report/issue-report-language-switch";
import { getReporterLanguage } from "@/features/issue/server/issue-report-language.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function ReportPage({ params }: PageProps<"/r/[reportToken]">) {
  return (
    <Suspense fallback={<div className="h-56 bg-accent" />}>
      <Report params={params} />
    </Suspense>
  );
}

async function Report({
  params,
}: Readonly<{ params: PageProps<"/r/[reportToken]">["params"] }>) {
  const { reportToken } = await params;
  await connection();
  const [unit, language] = await Promise.all([
    unitService.getUnitByReportToken(reportToken),
    getReporterLanguage(),
  ]);
  if (!unit) {
    const text = ISSUE_REPORT_TEXT[language];
    return (
      <main>
        <AppDocumentLanguage language={language} />
        <IssueReportHeader
          place="Turnover"
          title={text.invalidLink}
          intro={text.invalidLinkHint}
          languageSwitch={<IssueReportLanguageSwitch language={language} />}
        />
      </main>
    );
  }

  const categories = await issueService.listReportableCategories(reportToken);
  return (
    <IssueReportFlow
      reportToken={reportToken}
      unitName={unit.name}
      language={language}
      contactPhone={unit.organization.contactPhone}
      appliances={categories.map((category) => ({
        category,
        label: MANAGER_TEXT[language].appliance.categories[category],
        drawing: <ApplianceDrawing category={category} className="size-full" />,
      }))}
    />
  );
}
