import Link from "next/link";

import type {
  IssueResolution,
  ReporterRole,
} from "@turnover/core/issue/constants/issue.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { BUTTON_CLASSES } from "@/components/button.constants";
import Card from "@/components/card";
import IssueReopenButton from "@/features/issue/components/repair/issue-reopen-button";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueClosedCard({
  issue,
  handymen,
  language,
}: Readonly<{
  issue: Readonly<{
    id: string;
    unitId: string;
    reporterRole: ReporterRole;
    resolution: IssueResolution | null;
    costRon: number | null;
    costNote: string | null;
    resolvedByHandymanId: string | null;
  }>;
  handymen: ReadonlyArray<{ id: string; name: string }>;
  language: UserLanguage;
}>) {
  const { locale, repair: text, issues: issuesText } = MANAGER_TEXT[language];
  const ronFormat = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    trailingZeroDisplay: "stripIfInteger",
  });
  const fixedBy =
    issue.resolution === "FIXED_BY_REPORTER"
      ? issuesText.reporterRoles[issue.reporterRole]
      : handymen.find(({ id }) => id === issue.resolvedByHandymanId)?.name;
  const hasDetails = issue.costRon !== null || fixedBy || issue.costNote;

  return (
    <Card>
      {hasDetails && (
        <dl className="flex flex-col gap-2 text-[15px]">
          {issue.costRon !== null && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">{text.finalCostLabel}</dt>
              <dd className="font-semibold tabular-nums">
                {text.amountRon(ronFormat.format(issue.costRon))}
              </dd>
            </div>
          )}
          {fixedBy && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">{text.fixedByLabel}</dt>
              <dd className="min-w-0 text-right font-semibold break-words">
                {fixedBy}
              </dd>
            </div>
          )}
          {issue.costNote && (
            <div className="flex flex-col gap-0.5">
              <dt className="text-muted">{text.noteLabel}</dt>
              <dd className="break-words whitespace-pre-line">
                {issue.costNote}
              </dd>
            </div>
          )}
        </dl>
      )}
      {issue.resolution === "REPLACED" && (
        <Link
          href={`/units/${issue.unitId}/appliances/new`}
          className={BUTTON_CLASSES.primary}
        >
          {text.addNewAppliance}
        </Link>
      )}
      <IssueReopenButton issueId={issue.id} language={language} />
    </Card>
  );
}
