import Link from "next/link";

import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import {
  VISIT_TIME_ZONE,
  type IssueResolution,
  type IssueStatus,
  type ReporterRole,
} from "@turnover/core/issue/constants/issue.constants";
import type { StoredIssueDiagnosis } from "@turnover/core/issue/schemas/issue-diagnosis.schema";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";
import { toIsoDate, toZonedIsoDate } from "@turnover/core/utils/date.utils";

import Card from "@/components/card";
import IssueCloseForm from "@/features/issue/components/repair/issue-close-form";
import IssueReopenButton from "@/features/issue/components/repair/issue-reopen-button";
import IssueScheduleForm from "@/features/issue/components/repair/issue-schedule-form";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const SUMMARY_CLASS =
  "flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 text-[15px] font-semibold [&::-webkit-details-marker]:hidden";
const CHEVRON_ICON = (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="shrink-0 text-muted transition-transform group-open:rotate-180"
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export default function IssueRepairCard({
  issue,
  handymen,
  lastMessagedHandymanId,
  language,
}: Readonly<{
  issue: Readonly<{
    id: string;
    unitId: string;
    status: IssueStatus;
    reporterRole: ReporterRole;
    scheduledFor: Date | null;
    scheduledTime: string | null;
    resolution: IssueResolution | null;
    costRon: number | null;
    costNote: string | null;
    resolvedByHandymanId: string | null;
    resolvedAt: Date | null;
    diagnosis: StoredIssueDiagnosis | null;
    appliance: Readonly<{
      category: ApplianceCategory;
      brand: string | null;
      model: string | null;
      retiredAt: Date | null;
    }> | null;
  }>;
  handymen: ReadonlyArray<{ id: string; name: string }>;
  lastMessagedHandymanId: string | null;
  language: UserLanguage;
}>) {
  const {
    locale,
    repair: text,
    issues: issuesText,
    appliance: applianceText,
  } = MANAGER_TEXT[language];
  const today = toZonedIsoDate(new Date(), VISIT_TIME_ZONE);
  const visitDateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const resolvedAtFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "Europe/Bucharest",
  });
  const ronFormat = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    trailingZeroDisplay: "stripIfInteger",
  });
  const { appliance, diagnosis } = issue;

  if (issue.status === "RESOLVED" && issue.resolution && issue.resolvedAt) {
    const fixedBy =
      issue.resolution === "FIXED_BY_REPORTER"
        ? issuesText.reporterRoles[issue.reporterRole]
        : handymen.find(({ id }) => id === issue.resolvedByHandymanId)?.name;
    return (
      <Card title={text.title}>
        <p className="text-base font-semibold">
          {text.closedOn(resolvedAtFormat.format(issue.resolvedAt))} ·{" "}
          {text.resolutions[issue.resolution]}
        </p>
        <dl className="flex flex-col gap-2 text-sm">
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
              <dd className="text-right font-semibold">{fixedBy}</dd>
            </div>
          )}
          {issue.costNote && (
            <div className="flex flex-col gap-0.5 border-t border-line pt-2">
              <dt className="text-muted">{text.noteLabel}</dt>
              <dd className="whitespace-pre-line">{issue.costNote}</dd>
            </div>
          )}
        </dl>
        {issue.resolution === "REPLACED" && (
          <Link
            href={`/units/${issue.unitId}/appliances/new`}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-accent px-5 text-center text-[15px] font-semibold text-white"
          >
            {text.addNewAppliance}
          </Link>
        )}
        <IssueReopenButton issueId={issue.id} language={language} />
      </Card>
    );
  }

  return (
    <Card title={text.title}>
      {issue.status === "SCHEDULED" &&
        issue.scheduledFor &&
        (toIsoDate(issue.scheduledFor) < today ? (
          <p className="text-base font-semibold text-attention-text">
            {issuesText.visitWasDue(
              visitDateFormat.format(issue.scheduledFor),
              issue.scheduledTime,
            )}
          </p>
        ) : (
          <p className="text-base font-semibold text-accent-strong">
            {issuesText.visitOn(
              visitDateFormat.format(issue.scheduledFor),
              issue.scheduledTime,
            )}
          </p>
        ))}
      <details className="group border-t border-line">
        <summary className={SUMMARY_CLASS}>
          {text.scheduleTitle}
          {CHEVRON_ICON}
        </summary>
        <div className="pb-1">
          <IssueScheduleForm
            issueId={issue.id}
            scheduledFor={issue.scheduledFor && toIsoDate(issue.scheduledFor)}
            scheduledTime={issue.scheduledTime}
            today={today}
            language={language}
          />
        </div>
      </details>
      <details className="group border-t border-line">
        <summary className={SUMMARY_CLASS}>
          {text.closeTitle}
          {CHEVRON_ICON}
        </summary>
        <div className="pb-1">
          <IssueCloseForm
            issueId={issue.id}
            applianceName={
              appliance && !appliance.retiredAt
                ? [
                    applianceText.categories[appliance.category],
                    appliance.brand,
                    appliance.model,
                  ]
                    .filter(Boolean)
                    .join(" ")
                : null
            }
            repairEstimateRon={
              diagnosis &&
              sumCostRanges([diagnosis.partCostRon, diagnosis.labourCostRon])
            }
            newApplianceEstimateRon={diagnosis?.newApplianceCostRon ?? null}
            handymen={handymen}
            lastMessagedHandymanId={lastMessagedHandymanId}
            language={language}
          />
        </div>
      </details>
    </Card>
  );
}

function sumCostRanges(
  ranges: ReadonlyArray<StoredIssueDiagnosis["partCostRon"]>,
) {
  const present = ranges.filter((range) => range !== null);
  if (present.length === 0) return null;
  return {
    minRon: present.reduce((total, range) => total + range.minRon, 0),
    maxRon: present.reduce((total, range) => total + range.maxRon, 0),
  };
}
