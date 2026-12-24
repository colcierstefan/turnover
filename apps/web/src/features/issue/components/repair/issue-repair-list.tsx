import Link from "next/link";

import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import type {
  IssueResolution,
  ReporterRole,
} from "@turnover/core/issue/constants/issue.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueRepairList({
  repairs,
  showUnit,
  isOpenedFromIssues = false,
  language,
}: Readonly<{
  isOpenedFromIssues?: boolean;
  repairs: ReadonlyArray<{
    id: string;
    unitId: string;
    unit: Readonly<{ name: string }>;
    appliance: Readonly<{
      category: ApplianceCategory;
      brand: string | null;
      model: string | null;
    }> | null;
    description: string;
    reporterRole: ReporterRole;
    resolution: IssueResolution | null;
    resolvedAt: Date | null;
    resolvedByHandyman: Readonly<{ name: string }> | null;
    costRon: number | null;
    costNote: string | null;
  }>;
  showUnit: boolean;
  language: UserLanguage;
}>) {
  const {
    locale,
    repair: text,
    issues: issuesText,
    appliance: applianceText,
  } = MANAGER_TEXT[language];
  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "Europe/Bucharest",
  });
  const ronFormat = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    trailingZeroDisplay: "stripIfInteger",
  });

  if (repairs.length === 0) {
    return <p className="text-sm text-muted">{text.historyEmpty}</p>;
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {repairs.map((repair) => {
        const fixedBy =
          repair.resolution === "FIXED_BY_REPORTER"
            ? issuesText.reporterRoles[repair.reporterRole]
            : repair.resolvedByHandyman?.name;
        return (
          <li key={repair.id}>
            <Link
              href={`/units/${repair.unitId}/issues/${repair.id}${isOpenedFromIssues ? "?from=issues" : ""}`}
              className="flex flex-col gap-1 rounded-2xl border border-line bg-surface px-3.5 py-3"
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="line-clamp-2 min-w-0 text-base leading-[22px] font-semibold">
                  {[
                    repair.appliance
                      ? [
                          applianceText.categories[repair.appliance.category],
                          repair.appliance.brand,
                          repair.appliance.model,
                        ]
                          .filter(Boolean)
                          .join(" ")
                      : repair.description,
                    repair.resolution && text.resolutions[repair.resolution],
                  ]
                    .filter(Boolean)
                    .join(": ")}
                </span>
                <span className="shrink-0 text-xs text-muted">
                  {repair.resolvedAt && dateFormat.format(repair.resolvedAt)}
                </span>
              </span>
              {showUnit && (
                <span className="text-[13px] leading-[18px] text-muted">
                  {repair.unit.name}
                </span>
              )}
              {repair.costNote && (
                <span className="line-clamp-2 text-[13px] leading-[18px] text-muted">
                  {repair.costNote}
                </span>
              )}
              {(fixedBy || repair.costRon !== null) && (
                <span className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-[13px] text-foreground-soft">
                    {fixedBy && `${text.fixedByLabel}: ${fixedBy}`}
                  </span>
                  {repair.costRon !== null && (
                    <span className="text-[15px] font-semibold tabular-nums">
                      {text.amountRon(ronFormat.format(repair.costRon))}
                    </span>
                  )}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
