import { Suspense } from "react";
import { connection } from "next/server";

import { ISSUE_REPORT_TEXT } from "@turnover/core/issue/constants/issue-report-text.constants";
import unitService from "@turnover/core/unit/services/unit.service";

import AppBrand from "@/components/app-brand";
import AppDocumentLanguage from "@/components/app-document-language";
import IssueReportFlow from "@/features/issue/components/report/issue-report-flow";
import IssueReportLanguageSwitch from "@/features/issue/components/report/issue-report-language-switch";
import { getReporterLanguage } from "@/features/issue/server/issue-report-language.server";

export default function ReportPage({ params }: PageProps<"/r/[reportToken]">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-5 pt-5 pb-7">
      <Suspense fallback={<p className="text-muted">…</p>}>
        <Report params={params} />
      </Suspense>
    </main>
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
      <>
        <AppDocumentLanguage language={language} />
        <div className="flex items-center justify-between gap-3">
          <AppBrand />
          <IssueReportLanguageSwitch language={language} />
        </div>
        <div className="flex flex-col gap-2 pt-6">
          <h1 className="text-[28px] leading-[34px] font-bold tracking-tight">
            {text.invalidLink}
          </h1>
          <p className="text-base leading-6 text-foreground-soft">
            {text.invalidLinkHint}
          </p>
        </div>
      </>
    );
  }

  return (
    <IssueReportFlow
      reportToken={reportToken}
      unitName={unit.name}
      language={language}
      contactPhone={unit.organization.contactPhone}
    />
  );
}
