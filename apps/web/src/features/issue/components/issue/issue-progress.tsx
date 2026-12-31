import type { IssueStatus } from "@turnover/core/issue/constants/issue.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueProgress({
  status,
  isDiagnosed,
  language,
}: Readonly<{
  status: IssueStatus;
  isDiagnosed: boolean;
  language: UserLanguage;
}>) {
  const { issue: text, issues: issuesText } = MANAGER_TEXT[language];
  const isHandymanContacted = status === "CONTACTED" || status === "SCHEDULED";
  const steps = [
    { label: text.progressReported, isDone: true },
    { label: text.progressDiagnosed, isDone: isDiagnosed },
    {
      label: isHandymanContacted
        ? issuesText.statuses[status]
        : text.progressRepair,
      isDone: isHandymanContacted,
    },
    { label: text.progressFixed, isDone: false },
  ];
  const currentIndex = steps.findLastIndex(({ isDone }) => isDone) + 1;

  return (
    <ol aria-label={text.progressLabel} className="flex gap-1.5">
      {steps.map(({ label, isDone }, index) => {
        const isCurrent = index === currentIndex;
        return (
          <li
            key={label}
            aria-current={isCurrent ? "step" : undefined}
            className={`flex min-w-min flex-auto flex-col gap-1.5 text-[13px] leading-tight ${isCurrent ? "font-semibold" : isDone ? "font-medium" : "font-medium text-muted"}`}
          >
            <span
              className={`h-[5px] rounded-full ${isCurrent ? "bg-lamp" : isDone ? "bg-accent" : "bg-line"}`}
            />
            {label}
          </li>
        );
      })}
    </ol>
  );
}
