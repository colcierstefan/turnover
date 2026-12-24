import Link from "next/link";

import {
  VISIT_TIME_ZONE,
  type EmergencyType,
  type IssueCategory,
  type IssueStatus,
  type ReporterRole,
} from "@turnover/core/issue/constants/issue.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";
import { toIsoDate, toZonedIsoDate } from "@turnover/core/utils/date.utils";

import StatusChip from "@/components/status-chip";
import { ISSUE_CATEGORY_TONES } from "@/features/issue/constants/issue-category-tone.constants";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const BAR_CLASSES = {
  emergency: "bg-emergency",
  attention: "bg-attention",
  neutral: "bg-neutral",
  accent: "bg-accent",
  muted: "bg-pending",
};

export default function IssueOpenList({
  issues,
  isOpenedFromIssues = false,
  language,
}: Readonly<{
  isOpenedFromIssues?: boolean;
  issues: ReadonlyArray<{
    id: string;
    unitId: string;
    unit?: Readonly<{ name: string }>;
    description: string;
    status: IssueStatus;
    reporterRole: ReporterRole;
    reporterName: string | null;
    emergencyType: EmergencyType | null;
    category: IssueCategory | null;
    scheduledFor: Date | null;
    scheduledTime: string | null;
    createdAt: Date;
  }>;
  language: UserLanguage;
}>) {
  const { locale, issues: text, issue: issueText } = MANAGER_TEXT[language];
  const createdAtFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Bucharest",
  });
  const today = toZonedIsoDate(new Date(), VISIT_TIME_ZONE);
  const visitDateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });

  if (issues.length === 0) {
    return <p className="text-sm text-muted">{text.empty}</p>;
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {issues.map((issue) => {
        const tone = issue.emergencyType
          ? "emergency"
          : issue.category
            ? ISSUE_CATEGORY_TONES[issue.category]
            : "muted";
        return (
          <li key={issue.id}>
            <Link
              href={`/units/${issue.unitId}/issues/${issue.id}${isOpenedFromIssues ? "?from=issues" : ""}`}
              className="flex overflow-hidden rounded-2xl border border-line bg-surface"
            >
              <span
                aria-hidden="true"
                className={`w-[5px] shrink-0 ${BAR_CLASSES[tone]}`}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-1 px-3.5 py-3">
                <span className="line-clamp-3 text-base leading-[22px] font-semibold">
                  {issue.description}
                </span>
                <span className="text-[13px] leading-[18px] text-muted">
                  {issue.unit && `${issue.unit.name} · `}
                  {[text.reporterRoles[issue.reporterRole], issue.reporterName]
                    .filter(Boolean)
                    .join(", ")}{" "}
                  · {createdAtFormat.format(issue.createdAt)}
                </span>
                {issue.status === "SCHEDULED" &&
                  issue.scheduledFor &&
                  (toIsoDate(issue.scheduledFor) < today ? (
                    <span className="text-sm font-semibold text-attention-text">
                      {text.visitWasDue(
                        visitDateFormat.format(issue.scheduledFor),
                        issue.scheduledTime,
                      )}
                    </span>
                  ) : (
                    <span className="text-sm font-semibold text-accent-strong">
                      {text.visitOn(
                        visitDateFormat.format(issue.scheduledFor),
                        issue.scheduledTime,
                      )}
                    </span>
                  ))}
                <span className="mt-2 flex flex-wrap gap-2">
                  {issue.emergencyType ? (
                    <StatusChip tone="emergency">
                      {text.emergency(text.emergencyTypes[issue.emergencyType])}
                    </StatusChip>
                  ) : (
                    issue.category && (
                      <StatusChip tone={tone}>
                        {issueText.categories[issue.category]}
                      </StatusChip>
                    )
                  )}
                  <StatusChip tone="muted">
                    {text.statuses[issue.status]}
                  </StatusChip>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
