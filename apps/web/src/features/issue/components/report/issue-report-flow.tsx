"use client";

import { useEffect, useRef, useState } from "react";

import { ISSUE_REPORT_TEXT } from "@turnover/core/issue/constants/issue-report-text.constants";
import type { ReporterLanguage } from "@turnover/core/issue/constants/issue.constants";
import type { IssueReportStep } from "@turnover/core/issue/types/issue-report.types";

import AppDocumentLanguage from "@/components/app-document-language";
import Button from "@/components/button";
import type { ReportableAppliance } from "@/features/issue/components/report/issue-report-appliance-picker";
import IssueReportEmergency from "@/features/issue/components/report/issue-report-emergency";
import IssueReportFollowUpForm from "@/features/issue/components/report/issue-report-follow-up-form";
import IssueReportForm from "@/features/issue/components/report/issue-report-form";
import IssueReportHeader from "@/features/issue/components/report/issue-report-header";
import IssueReportLanguageSwitch from "@/features/issue/components/report/issue-report-language-switch";
import IssueReportTips from "@/features/issue/components/report/issue-report-tips";

type FlowStep = IssueReportStep | { step: "FORM" } | { step: "FIXED" };

const OPENING_STEP: FlowStep = { step: "FORM" };

export default function IssueReportFlow({
  reportToken,
  unitName,
  language,
  contactPhone,
  appliances,
}: Readonly<{
  reportToken: string;
  unitName: string;
  language: ReporterLanguage;
  contactPhone: string | null;
  appliances: ReadonlyArray<ReportableAppliance>;
}>) {
  const [current, setCurrent] = useState<FlowStep>(OPENING_STEP);
  const [applianceCategory, setApplianceCategory] = useState("");
  const titleRef = useRef<HTMLHeadingElement>(null);
  const text = ISSUE_REPORT_TEXT[language];

  useEffect(() => {
    if (current === OPENING_STEP) return;
    window.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, [current]);

  if (current.step === "EMERGENCY") {
    return (
      <IssueReportEmergency
        unitName={unitName}
        language={language}
        emergencyType={current.emergencyType}
        contactPhone={contactPhone}
        titleRef={titleRef}
      />
    );
  }

  const { title, intro, content } = getScreen(current);

  return (
    <>
      <AppDocumentLanguage language={language} />
      <IssueReportHeader
        place={unitName}
        title={title}
        intro={intro}
        titleRef={titleRef}
        languageSwitch={
          current.step === "FORM" && (
            <IssueReportLanguageSwitch language={language} />
          )
        }
      />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-5 pb-7">
        {content}
      </main>
    </>
  );

  function getScreen(shown: Exclude<FlowStep, { step: "EMERGENCY" }>) {
    switch (shown.step) {
      case "FORM":
        return {
          title: text.formTitle,
          intro: text.formIntro,
          content: (
            <IssueReportForm
              reportToken={reportToken}
              language={language}
              contactPhone={contactPhone}
              appliances={appliances}
              onStep={(step, pickedCategory) => {
                setApplianceCategory(pickedCategory);
                setCurrent(step);
              }}
            />
          ),
        };
      case "FOLLOW_UPS":
        return {
          title: text.followUpsTitle,
          intro: text.followUpsIntro,
          content: (
            <IssueReportFollowUpForm
              reportToken={reportToken}
              language={language}
              issueId={shown.issueId}
              applianceCategory={applianceCategory}
              followUps={shown.followUps}
              onStep={setCurrent}
            />
          ),
        };
      case "TIPS":
        return {
          title: text.tipsTitle,
          intro: text.tipsIntro,
          content: (
            <IssueReportTips
              reportToken={reportToken}
              language={language}
              issueId={shown.issueId}
              applianceCategory={applianceCategory}
              tips={shown.tips}
              onFixed={() => setCurrent({ step: "FIXED" })}
              onStillBroken={() =>
                setCurrent({ step: "SENT", issueId: shown.issueId })
              }
            />
          ),
        };
      case "SENT":
      case "FIXED":
        return {
          title: shown.step === "SENT" ? text.sentTitle : text.fixedTitle,
          intro: shown.step === "SENT" ? text.sentBody : text.fixedBody,
          content: (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCurrent({ step: "FORM" })}
            >
              {text.reportAnother}
            </Button>
          ),
        };
    }
  }
}
