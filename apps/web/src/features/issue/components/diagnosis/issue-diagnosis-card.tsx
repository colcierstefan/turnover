import type { ReachedAiLimit } from "@turnover/core/ai-usage/types/ai-usage.types";
import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import type {
  IssueCategory,
  WarrantyStatus,
} from "@turnover/core/issue/constants/issue.constants";
import type { StoredIssueDiagnosis } from "@turnover/core/issue/schemas/issue-diagnosis.schema";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import AiLimitNote from "@/components/ai-limit-note";
import Card from "@/components/card";
import StatusChip from "@/components/status-chip";
import IssueApplianceSelect from "@/features/issue/components/diagnosis/issue-appliance-select";
import IssueCostEstimate from "@/features/issue/components/diagnosis/issue-cost-estimate";
import IssueDiagnoseButton from "@/features/issue/components/diagnosis/issue-diagnose-button";
import IssueStepList from "@/features/issue/components/issue/issue-step-list";
import { ISSUE_CATEGORY_TONES } from "@/features/issue/constants/issue-category-tone.constants";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const SECTION_LABEL_CLASS =
  "text-xs font-semibold tracking-wider text-muted uppercase";

export default function IssueDiagnosisCard({
  issue,
  appliances,
  isResolved,
  reachedDiagnosisLimit,
  language,
}: Readonly<{
  isResolved: boolean;
  reachedDiagnosisLimit: ReachedAiLimit | null;
  issue: Readonly<{
    id: string;
    category: IssueCategory | null;
    diagnosis: StoredIssueDiagnosis | null;
    appliance: Readonly<{
      id: string;
      category: ApplianceCategory;
      brand: string | null;
      model: string | null;
      warrantyUntil: Date | null;
      warrantyStatus: WarrantyStatus;
    }> | null;
  }>;
  appliances: ReadonlyArray<{
    id: string;
    category: ApplianceCategory;
    brand: string | null;
    model: string | null;
  }>;
  language: UserLanguage;
}>) {
  const {
    locale,
    issue: text,
    appliance: applianceText,
  } = MANAGER_TEXT[language];
  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const { diagnosis, appliance } = issue;

  return (
    <>
      <Card title={text.diagnosisTitle}>
        {isResolved ? (
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-foreground-soft">
              {text.applianceLabel}
            </span>
            <p className="text-[15px] leading-[22px]">
              {appliance
                ? [
                    applianceText.categories[appliance.category],
                    appliance.brand,
                    appliance.model,
                  ]
                    .filter(Boolean)
                    .join(" ")
                : text.noAppliance}
            </p>
          </div>
        ) : (
          <IssueApplianceSelect
            issueId={issue.id}
            applianceId={appliance?.id ?? null}
            appliances={
              appliance && !appliances.some(({ id }) => id === appliance.id)
                ? [...appliances, appliance]
                : appliances
            }
            language={language}
          />
        )}
        {appliance && (
          <p className="text-[13px] leading-[18px] text-muted">
            {text.warranty[appliance.warrantyStatus](
              appliance.warrantyUntil
                ? dateFormat.format(appliance.warrantyUntil)
                : "",
            )}
          </p>
        )}
        {diagnosis && issue.category ? (
          <>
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
            <div className="flex flex-col gap-1.5">
              <h3 className={SECTION_LABEL_CLASS}>{text.likelyCauseTitle}</h3>
              <p className="text-[15px] leading-[22px]">
                {diagnosis.likelyCause}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className={SECTION_LABEL_CLASS}>{text.nextStepsTitle}</h3>
              <IssueStepList steps={diagnosis.nextSteps} />
            </div>
          </>
        ) : (
          <p className="text-sm text-muted">{text.notDiagnosed}</p>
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
              language={language}
            />
          ))}
      </Card>
      {diagnosis && issue.category && (
        <IssueCostEstimate
          partCostRon={diagnosis.partCostRon}
          labourCostRon={diagnosis.labourCostRon}
          newApplianceCostRon={diagnosis.newApplianceCostRon}
          language={language}
        />
      )}
    </>
  );
}
