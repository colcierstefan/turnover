import type { ReachedAiLimit } from "@turnover/core/ai-usage/types/ai-usage.types";
import type { IssueCategory } from "@turnover/core/issue/constants/issue.constants";
import type { StoredIssueDiagnosis } from "@turnover/core/issue/schemas/issue-diagnosis.schema";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import AiLimitNote from "@/components/ai-limit-note";
import StatusChip from "@/components/status-chip";
import IssueDiagnoseButton from "@/features/issue/components/diagnosis/issue-diagnose-button";
import IssueStepList from "@/features/issue/components/issue/issue-step-list";
import { ISSUE_CATEGORY_TONES } from "@/features/issue/constants/issue-category-tone.constants";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const SECTION_LABEL_CLASS = "text-[15px] font-semibold";

export default function IssueDiagnosisDetails({
  issue,
  areStepsShown,
  isResolved,
  reachedDiagnosisLimit,
  language,
}: Readonly<{
  issue: Readonly<{
    id: string;
    category: IssueCategory | null;
    diagnosis: StoredIssueDiagnosis | null;
  }>;
  areStepsShown: boolean;
  isResolved: boolean;
  reachedDiagnosisLimit: ReachedAiLimit | null;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language].issue;
  const { diagnosis } = issue;

  return (
    <>
      {diagnosis && issue.category ? (
        <>
          {areStepsShown && (
            <div className="flex flex-col gap-2">
              <h3 className={SECTION_LABEL_CLASS}>{text.nextStepsTitle}</h3>
              <IssueStepList steps={diagnosis.nextSteps} />
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <h3 className={SECTION_LABEL_CLASS}>{text.likelyCauseTitle}</h3>
            <p className="text-[15px] leading-[22px] break-words">
              {diagnosis.likelyCause}
            </p>
          </div>
          <span className="flex flex-wrap gap-2">
            <StatusChip tone={ISSUE_CATEGORY_TONES[issue.category]}>
              {text.categories[issue.category]}
            </StatusChip>
            {diagnosis.trade && (
              <StatusChip tone="muted">
                <span className="sr-only">{text.tradeLabel}: </span>
                {text.trades[diagnosis.trade]}
              </StatusChip>
            )}
          </span>
        </>
      ) : (
        <p className="text-[15px] text-muted">{text.notDiagnosed}</p>
      )}
      {!isResolved &&
        (reachedDiagnosisLimit ? (
          <AiLimitNote
            topic="diagnosis"
            reachedLimit={reachedDiagnosisLimit}
            language={language}
          />
        ) : (
          <IssueDiagnoseButton
            issueId={issue.id}
            isDiagnosed={diagnosis !== null}
            variant="secondary"
            language={language}
          />
        ))}
    </>
  );
}
