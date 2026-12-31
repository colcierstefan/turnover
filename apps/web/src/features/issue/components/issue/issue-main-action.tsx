import Link from "next/link";

import type { ReachedAiLimit } from "@turnover/core/ai-usage/types/ai-usage.types";
import type { IssueNextStep } from "@turnover/core/issue/utils/issue-next-step.utils";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import AiLimitNote from "@/components/ai-limit-note";
import { BUTTON_CLASSES } from "@/components/button.constants";
import FoldedSectionButton from "@/components/folded-section-button";
import IssueDiagnoseButton from "@/features/issue/components/diagnosis/issue-diagnose-button";
import IssueVisitText from "@/features/issue/components/issue/issue-visit-text";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueMainAction({
  issue,
  nextStep,
  handymanName,
  messageHref,
  openedSection,
  reachedDiagnosisLimit,
  language,
}: Readonly<{
  issue: Readonly<{
    id: string;
    scheduledFor: Date | null;
    scheduledTime: string | null;
  }>;
  nextStep: IssueNextStep;
  handymanName: string | null;
  messageHref: string;
  openedSection: string | undefined;
  reachedDiagnosisLimit: ReachedAiLimit | null;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language].nextStep;
  const visitText = issue.scheduledFor && (
    <IssueVisitText
      scheduledFor={issue.scheduledFor}
      scheduledTime={issue.scheduledTime}
      handymanName={handymanName}
      language={language}
    />
  );

  switch (nextStep) {
    case "CONFIRM_FIX":
      return (
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="text-title">{text.wasItFixed}</h2>
            <p className="mt-1 text-[15px] break-words text-muted">
              {visitText}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <FoldedSectionButton
              sectionName="close"
              isOpenedOnLoad={openedSection === "close"}
              className="flex-1"
            >
              {text.fixed}
            </FoldedSectionButton>
            <FoldedSectionButton
              sectionName="visit"
              isOpenedOnLoad={openedSection === "visit"}
              variant="secondary"
              className="flex-1"
            >
              {text.notFixed}
            </FoldedSectionButton>
          </div>
        </section>
      );
    case "WAIT_FOR_VISIT":
      return <p className="text-title break-words">{visitText}</p>;
    case "SET_VISIT":
      return (
        <FoldedSectionButton
          sectionName="visit"
          isOpenedOnLoad={openedSection === "visit"}
        >
          {text.setVisit}
        </FoldedSectionButton>
      );
    case "DIAGNOSE":
      return reachedDiagnosisLimit ? (
        <AiLimitNote
          topic="diagnosis"
          reachedLimit={reachedDiagnosisLimit}
          language={language}
        />
      ) : (
        <IssueDiagnoseButton
          issueId={issue.id}
          isDiagnosed={false}
          variant="primary"
          language={language}
        />
      );
    case "SEE_WARRANTY_STEPS":
    case "SEE_STEPS":
      return (
        <FoldedSectionButton
          sectionName="steps"
          isOpenedOnLoad={openedSection === "steps"}
        >
          {nextStep === "SEE_STEPS" ? text.seeSteps : text.seeWarrantySteps}
        </FoldedSectionButton>
      );
    case "MESSAGE_HANDYMAN":
      return (
        <Link href={messageHref} className={BUTTON_CLASSES.primary}>
          {text.messageHandyman}
        </Link>
      );
  }
}
