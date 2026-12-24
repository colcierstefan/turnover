import Link from "next/link";

import type issueService from "@turnover/core/issue/services/issue.service";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Card from "@/components/card";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default async function IssueSummaryCard({
  summary,
  language,
}: Readonly<{
  summary: ReturnType<typeof issueService.getIssueSummary>;
  language: UserLanguage;
}>) {
  const resolvedSummary = await summary;
  if (!resolvedSummary) return null;
  const { issues: text, appliance: applianceText } = MANAGER_TEXT[language];

  return (
    <Card title={text.summaryTitle} tone="accent">
      <p className="text-[17px] leading-[23px] font-semibold">
        {resolvedSummary.headline}
      </p>
      <ul className="flex flex-col gap-2 text-sm">
        {resolvedSummary.points.map((point) => (
          <li key={point.text} className="flex gap-2">
            <span
              aria-hidden="true"
              className="mt-[7px] size-1.5 shrink-0 rounded-full bg-accent"
            />
            <div className="flex min-w-0 flex-col">
              <p>{point.text}</p>
              <span className="flex min-w-0 flex-wrap gap-x-2">
                {point.issues.map((issue) => (
                  <Link
                    key={issue.id}
                    href={`/units/${issue.unitId}/issues/${issue.id}?from=issues`}
                    className="inline-flex min-h-11 max-w-full items-center"
                  >
                    <span className="inline-flex h-7 max-w-full items-center rounded-full border border-accent-line bg-surface px-2.5 text-xs font-semibold text-accent-strong">
                      <span className="truncate">
                        {issue.applianceCategory
                          ? applianceText.categories[issue.applianceCategory]
                          : issue.description}
                        {" · "}
                        {issue.unitName}
                      </span>
                    </span>
                  </Link>
                ))}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
