import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import type {
  EmergencyType,
  IssueResolution,
  ReporterRole,
} from "@turnover/core/issue/constants/issue.constants";
import type { StoredIssueDiagnosis } from "@turnover/core/issue/schemas/issue-diagnosis.schema";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import PageSceneHeader from "@/components/page-scene-header";
import IssueDrawing from "@/features/issue/components/issue/issue-drawing";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueHeader({
  issue,
  back,
  language,
}: Readonly<{
  issue: Readonly<{
    description: string;
    reporterRole: ReporterRole;
    reporterName: string | null;
    createdAt: Date;
    emergencyType: EmergencyType | null;
    resolution: IssueResolution | null;
    resolvedAt: Date | null;
    diagnosis: StoredIssueDiagnosis | null;
    appliance: Readonly<{ category: ApplianceCategory }> | null;
  }>;
  back: { href: string; label: string };
  language: UserLanguage;
}>) {
  const {
    locale,
    issue: text,
    issues: issuesText,
    repair: repairText,
  } = MANAGER_TEXT[language];
  const { diagnosis, emergencyType, resolution, resolvedAt } = issue;
  const createdAtFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Bucharest",
  });
  const resolvedAtFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "Europe/Bucharest",
  });
  const panelLabel = resolution
    ? repairText.resolutions[resolution]
    : diagnosis && text.mostLikely;
  const headline = resolvedAt
    ? repairText.closedOn(resolvedAtFormat.format(resolvedAt))
    : diagnosis
      ? diagnosis.likelyCauseTitle
      : text.notDiagnosed;

  return (
    <PageSceneHeader
      back={back}
      tone={emergencyType && !resolvedAt ? "emergency" : "accent"}
      panel={
        <>
          {panelLabel && (
            <p className="mb-0.5 text-[15px] font-medium text-lamp-light">
              {panelLabel}
            </p>
          )}
          {headline ? (
            <h1 className="text-[34px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance break-words">
              {headline}
            </h1>
          ) : (
            <h1 className="text-title break-words">{diagnosis?.likelyCause}</h1>
          )}
        </>
      }
    >
      <div className="flex min-h-[212px] justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-2 pt-3 pb-5">
          {emergencyType && (
            <p className="text-[17px] leading-tight font-semibold break-words text-lamp-light">
              {issuesText.emergency(issuesText.emergencyTypes[emergencyType])}
            </p>
          )}
          {diagnosis?.problemTitle ? (
            <p className="text-xl leading-tight font-semibold break-words">
              {diagnosis.problemTitle}
            </p>
          ) : (
            <blockquote className="line-clamp-6 text-[17px] leading-[1.3] font-medium break-words">
              “{issue.description}”
            </blockquote>
          )}
          <p
            className={`text-sm break-words ${emergencyType && !resolvedAt ? "text-emergency-tint" : "text-accent-muted"}`}
          >
            {[issuesText.reporterRoles[issue.reporterRole], issue.reporterName]
              .filter(Boolean)
              .join(", ")}
            <br />
            {createdAtFormat.format(issue.createdAt)}
          </p>
        </div>
        <IssueDrawing
          applianceCategory={issue.appliance?.category ?? null}
          trade={diagnosis?.trade ?? null}
          emergencyType={emergencyType}
          hasProblem={!resolvedAt}
          preserveAspectRatio="xMidYMax"
          className="mt-auto h-[204px] w-40 shrink-0"
        />
      </div>
    </PageSceneHeader>
  );
}
