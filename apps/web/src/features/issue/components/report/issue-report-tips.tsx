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
  applianceCategory,
  tips,
  onFixed,
  onStillBroken,
}: Readonly<{
  reportToken: string;
  language: ReporterLanguage;
  issueId: string;
  applianceCategory: string;
  tips: ReadonlyArray<string>;
  onFixed: () => void;
  onStillBroken: () => void;
}>) {
  const text = ISSUE_REPORT_TEXT[language];
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-1 flex-col gap-5">
      <ol role="list" className="-mt-3 divide-y divide-line">
        {tips.map((tip, index) => (
          <li
            key={tip}
            className="flex items-center gap-3.5 py-3.5 text-[17px] leading-6"
          >
            <span
              aria-hidden="true"
              className="w-5 shrink-0 text-[27px] leading-none font-semibold text-accent"
            >
              {index + 1}
            </span>
            {tip}
          </li>
        ))}
      </ol>
      {error && (
        <p role="alert" className="text-sm text-attention-text">
          {error}
        </p>
      )}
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
                await markIssueStillBroken({
                  reportToken,
                  issueId,
                  applianceCategory,
                });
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
