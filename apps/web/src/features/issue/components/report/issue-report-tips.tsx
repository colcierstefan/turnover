"use client";

import { useState, useTransition } from "react";

import { ISSUE_REPORT_TEXT } from "@turnover/core/issue/constants/issue-report-text.constants";
import type { ReporterLanguage } from "@turnover/core/issue/constants/issue.constants";

import Button from "@/components/button";
import {
  markIssueFixed,
  markIssueStillBroken,
} from "@/features/issue/actions/issue-report.actions";

export default function IssueReportTips({
  reportToken,
  language,
  issueId,
  tips,
  onFixed,
  onStillBroken,
}: Readonly<{
  reportToken: string;
  language: ReporterLanguage;
  issueId: string;
  tips: ReadonlyArray<string>;
  onFixed: () => void;
  onStillBroken: () => void;
}>) {
  const text = ISSUE_REPORT_TEXT[language];
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-1 flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h2 className="text-[28px] leading-[34px] font-bold tracking-tight">
          {text.tipsTitle}
        </h2>
        <p className="text-base leading-6 text-foreground-soft">
          {text.tipsIntro}
        </p>
      </div>
      <ol className="flex flex-col gap-2">
        {tips.map((tip, index) => (
          <li
            key={tip}
            className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-3.5 py-3 text-base leading-[22px]"
          >
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-tint text-sm font-bold text-accent-strong"
            >
              {index + 1}
            </span>
            {tip}
          </li>
        ))}
      </ol>
      {error && <p className="text-sm text-emergency-text">{error}</p>}
      <div className="mt-auto flex flex-col gap-2.5">
        <Button
          type="button"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              try {
                await markIssueFixed({ reportToken, issueId });
                onFixed();
              } catch {
                setError(text.stepFailed);
              }
            })
          }
        >
          {text.fixed}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              try {
                await markIssueStillBroken({ reportToken, issueId });
                onStillBroken();
              } catch {
                setError(text.stepFailed);
              }
            })
          }
        >
          {text.stillBroken}
        </Button>
      </div>
    </div>
  );
}
