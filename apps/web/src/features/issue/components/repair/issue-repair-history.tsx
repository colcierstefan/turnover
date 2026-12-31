import Link from "next/link";

import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import type {
  IssueResolution,
  ReporterRole,
} from "@turnover/core/issue/constants/issue.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueRepairHistory({
  repairs,
  isApplianceShown,
  language,
}: Readonly<{
  repairs: ReadonlyArray<{
    id: string;
    unitId: string;
    appliance: Readonly<{ category: ApplianceCategory }> | null;
    description: string;
    reporterRole: ReporterRole;
    resolution: IssueResolution | null;
    resolvedAt: Date | null;
    resolvedByHandyman: Readonly<{ name: string }> | null;
    costRon: number | null;
    costNote: string | null;
  }>;
  isApplianceShown: boolean;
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
    return <p className="text-[15px] text-muted">{text.historyEmpty}</p>;
  }

  return (
    <ul className="flex flex-col divide-y divide-line">
      {repairs.map((repair) => (
        <li key={repair.id}>
          <Link
            href={`/units/${repair.unitId}/issues/${repair.id}`}
            className="flex min-h-14 items-center gap-3 py-3"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="line-clamp-2 text-base leading-snug font-semibold break-words">
                {isApplianceShown &&
                  repair.appliance &&
                  `${applianceText.categories[repair.appliance.category]}: `}
                {repair.costNote ?? repair.description}
              </span>
              <span className="text-sm text-muted">
                {[
                  repair.resolution && text.resolutions[repair.resolution],
                  repair.resolution === "FIXED_BY_REPORTER"
                    ? issuesText.reporterRoles[repair.reporterRole]
                    : repair.resolvedByHandyman?.name,
                  repair.resolvedAt && dateFormat.format(repair.resolvedAt),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </span>
            {repair.costRon !== null && (
              <span className="shrink-0 text-base font-semibold tabular-nums">
                {text.amountRon(ronFormat.format(repair.costRon))}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
