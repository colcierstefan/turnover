import Link from "next/link";

import type { ReachedAiLimit } from "@turnover/core/ai-usage/types/ai-usage.types";
import type issueService from "@turnover/core/issue/services/issue.service";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import AiLimitNote from "@/components/ai-limit-note";
import { BUTTON_CLASSES } from "@/components/button.constants";
import Lamplight from "@/components/lamplight";
import IssueDiagnoseButton from "@/features/issue/components/diagnosis/issue-diagnose-button";
import IssueDrawing from "@/features/issue/components/issue/issue-drawing";
import IssueVisitText from "@/features/issue/components/issue/issue-visit-text";
import IssueFixedQuestion from "@/features/issue/components/today/issue-fixed-question";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

type TodayIssue = Awaited<
  ReturnType<typeof issueService.listIssuesForToday>
>["needsManager"][number];

const TONES = {
  emergency: {
    card: "bg-emergency text-white",
    note: "text-emergency-tint",
    button: "lamp",
  },
  lit: {
    card: "bg-accent text-white",
    note: "text-accent-muted",
    button: "lamp",
  },
  waiting: { card: "bg-mist", note: "text-muted", button: "primary" },
} as const;

export default function IssueTodayCard({
  issue,
  toneName,
  reachedDiagnosisLimit,
  language,
}: Readonly<{
  issue: TodayIssue;
  toneName: keyof typeof TONES;
  reachedDiagnosisLimit: ReachedAiLimit | null;
  language: UserLanguage;
}>) {
  const tone = TONES[toneName];
  const issuePath = `/units/${issue.unitId}/issues/${issue.id}`;

  return (
    <article
      className={`relative flex min-h-[214px] flex-col overflow-hidden rounded-[20px] p-4.5 ${tone.card}`}
    >
      {toneName === "lit" && (
        <Lamplight className="-right-30 -bottom-28 size-82" />
      )}
      <IssueDrawing
        applianceCategory={issue.appliance?.category ?? null}
        trade={issue.diagnosis?.trade ?? null}
        emergencyType={issue.emergencyType}
        hasProblem
        preserveAspectRatio="xMidYMax"
        className="absolute -right-5 -bottom-3 h-46 w-40"
      />
      <div className="relative mb-3.5 flex w-[calc(100%-132px)] flex-1 flex-col gap-1.5">
        <p className={`text-sm font-medium break-words ${tone.note}`}>
          {issue.unit.name}
        </p>
        <h2 className="text-[23px] leading-[1.13] font-semibold tracking-[-0.02em]">
          <Link
            href={`${issuePath}?from=today`}
            className="line-clamp-5 break-words"
          >
            {issue.diagnosis?.problemTitle ?? issue.description}
          </Link>
        </h2>
        <p className={`line-clamp-4 text-[15px] break-words ${tone.note}`}>
          <IssueNote issue={issue} language={language} />
        </p>
      </div>
      <div className="relative flex">
        <IssueTodayAction
          issue={issue}
          issuePath={issuePath}
          variant={tone.button}
          reachedDiagnosisLimit={reachedDiagnosisLimit}
          language={language}
        />
      </div>
    </article>
  );
}

function IssueNote({
  issue,
  language,
}: Readonly<{ issue: TodayIssue; language: UserLanguage }>) {
  const { locale, today, issue: issueText, issues } = MANAGER_TEXT[language];

  if (issue.emergencyType) {
    return issues.emergency(issues.emergencyTypes[issue.emergencyType]);
  }
  switch (issue.nextStep) {
    case "CONFIRM_FIX":
    case "WAIT_FOR_VISIT":
      return (
        issue.scheduledFor && (
          <IssueVisitText
            scheduledFor={issue.scheduledFor}
            scheduledTime={issue.scheduledTime}
            handymanName={issue.handymanName}
            language={language}
          />
        )
      );
    case "SET_VISIT":
      return today.handymanMessaged(issue.handymanName);
    case "DIAGNOSE":
      return issueText.notDiagnosed;
    case "SEE_WARRANTY_STEPS":
      return (
        issue.appliance?.warrantyUntil &&
        issueText.warranty.UNDER_WARRANTY(
          new Intl.DateTimeFormat(locale, {
            dateStyle: "medium",
            timeZone: "UTC",
          }).format(issue.appliance.warrantyUntil),
        )
      );
    case "SEE_STEPS":
    case "MESSAGE_HANDYMAN":
      return (
        issue.diagnosis &&
        today.mostLikely(
          issue.diagnosis.likelyCauseTitle ?? issue.diagnosis.likelyCause,
        )
      );
  }
}

function IssueTodayAction({
  issue,
  issuePath,
  variant,
  reachedDiagnosisLimit,
  language,
}: Readonly<{
  issue: TodayIssue;
  issuePath: string;
  variant: "primary" | "lamp";
  reachedDiagnosisLimit: ReachedAiLimit | null;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language].nextStep;
  const getSectionHref = (sectionName: string) =>
    `${issuePath}?from=today&show=${sectionName}`;
  const renderLink = (href: string, label: string) => (
    <Link href={href} className={BUTTON_CLASSES[variant]}>
      {label}
    </Link>
  );

  if (issue.emergencyType) {
    return renderLink(`${issuePath}?from=today`, text.openIssue);
  }
  switch (issue.nextStep) {
    case "CONFIRM_FIX":
      return (
        <IssueFixedQuestion
          closeHref={getSectionHref("close")}
          visitHref={getSectionHref("visit")}
          variant={variant}
          language={language}
        />
      );
    case "SET_VISIT":
      return renderLink(getSectionHref("visit"), text.setVisit);
    case "DIAGNOSE":
      return reachedDiagnosisLimit ? (
        <AiLimitNote
          topic="diagnosis"
          reachedLimit={reachedDiagnosisLimit}
          language={language}
        />
      ) : (
        <div className="flex flex-col items-start gap-2">
          <IssueDiagnoseButton
            issueId={issue.id}
            isDiagnosed={false}
            variant={variant}
            language={language}
          />
        </div>
      );
    case "SEE_WARRANTY_STEPS":
      return renderLink(getSectionHref("steps"), text.seeWarrantySteps);
    case "SEE_STEPS":
      return renderLink(getSectionHref("steps"), text.seeSteps);
    case "MESSAGE_HANDYMAN":
      return renderLink(
        `${issuePath}/message?from=today`,
        text.messageHandyman,
      );
    case "WAIT_FOR_VISIT":
      return null;
  }
}
