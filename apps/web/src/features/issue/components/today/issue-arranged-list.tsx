import Link from "next/link";

import type issueService from "@turnover/core/issue/services/issue.service";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import IssueDrawing from "@/features/issue/components/issue/issue-drawing";
import IssueVisitText from "@/features/issue/components/issue/issue-visit-text";

export default function IssueArrangedList({
  issues,
  language,
}: Readonly<{
  issues: Awaited<
    ReturnType<typeof issueService.listIssuesForToday>
  >["arranged"];
  language: UserLanguage;
}>) {
  return (
    <ul className="flex flex-col divide-y divide-line">
      {issues.map((issue) => (
        <li key={issue.id}>
          <Link
            href={`/units/${issue.unitId}/issues/${issue.id}?from=today`}
            className="flex min-h-17 items-center gap-3.5 py-2.5"
          >
            <span className="flex h-12 w-15 shrink-0 items-center justify-center rounded-xl bg-accent-tint">
              <IssueDrawing
                applianceCategory={issue.appliance?.category ?? null}
                trade={issue.diagnosis?.trade ?? null}
                emergencyType={issue.emergencyType}
                hasProblem={false}
                className="h-9 w-12"
              />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="line-clamp-2 leading-snug font-semibold break-words">
                {issue.diagnosis?.problemTitle ?? issue.description}
              </span>
              <span className="text-sm break-words text-muted">
                {issue.unit.name}
                {" · "}
                {issue.scheduledFor && (
                  <IssueVisitText
                    scheduledFor={issue.scheduledFor}
                    scheduledTime={issue.scheduledTime}
                    handymanName={issue.handymanName}
                    language={language}
                  />
                )}
              </span>
            </span>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </Link>
        </li>
      ))}
    </ul>
  );
}
