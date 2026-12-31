"use client";

import { useTransition } from "react";

import type { ReporterLanguage } from "@turnover/core/issue/constants/issue.constants";

import { chooseReporterLanguage } from "@/features/issue/actions/issue-report.actions";

const LANGUAGES: ReadonlyArray<ReporterLanguage> = ["EN", "RO"];

export default function IssueReportLanguageSwitch({
  language,
}: Readonly<{ language: ReporterLanguage }>) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex shrink-0 gap-[3px] rounded-[14px] bg-accent-raised p-[3px] text-[15px] font-semibold">
      {LANGUAGES.map((option) => (
        <button
          key={option}
          type="button"
          disabled={isPending || option === language}
          aria-pressed={option === language}
          onClick={() => startTransition(() => chooseReporterLanguage(option))}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-[11px] text-white aria-pressed:bg-white aria-pressed:text-accent"
        >
          {option}
        </button>
      ))}
    </div>
  );
}
