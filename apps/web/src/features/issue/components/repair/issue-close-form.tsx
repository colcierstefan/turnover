"use client";

import { useActionState, useState } from "react";

import {
  MANAGER_ISSUE_RESOLUTIONS,
  type IssueResolution,
} from "@turnover/core/issue/constants/issue.constants";
import type { CostRange } from "@turnover/core/issue/schemas/issue-diagnosis.schema";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import Form from "@/components/form";
import Input from "@/components/input";
import { closeIssue } from "@/features/issue/actions/issue.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueCloseForm({
  issueId,
  applianceName,
  repairEstimateRon,
  newApplianceEstimateRon,
  handymen,
  lastMessagedHandymanId,
  language,
}: Readonly<{
  issueId: string;
  applianceName: string | null;
  repairEstimateRon: CostRange | null;
  newApplianceEstimateRon: CostRange | null;
  handymen: ReadonlyArray<{ id: string; name: string }>;
  lastMessagedHandymanId: string | null;
  language: UserLanguage;
}>) {
  const { locale, repair: text, issue: issueText } = MANAGER_TEXT[language];
  const [error, formAction, isPending] = useActionState(closeIssue, null);
  const [resolution, setResolution] = useState<IssueResolution>("REPAIRED");
  const ronFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const estimates = [
    { label: text.repairEstimateLabel, range: repairEstimateRon },
    { label: text.newApplianceEstimateLabel, range: newApplianceEstimateRon },
  ].flatMap(({ label, range }) =>
    range
      ? [
          `${label}: ${issueText.costRange(ronFormat.format(range.minRon), ronFormat.format(range.maxRon))}`,
        ]
      : [],
  );

  return (
    <Form action={formAction} className="flex flex-col gap-3.5">
      <input type="hidden" name="issueId" value={issueId} />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[15px] font-semibold">
          {text.resolutionLabel}
        </legend>
        {MANAGER_ISSUE_RESOLUTIONS.map((option) => (
          <label
            key={option}
            className="group/outcome flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl bg-field px-4 text-base font-medium has-checked:bg-accent has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
          >
            <input
              type="radio"
              name="resolution"
              value={option}
              checked={resolution === option}
              onChange={() => setResolution(option)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className="flex size-5.5 shrink-0 items-center justify-center rounded-full border-2 border-muted group-has-checked/outcome:border-lamp-light"
            >
              <span className="size-2.5 rounded-full group-has-checked/outcome:bg-lamp-light" />
            </span>
            {text.resolutions[option]}
          </label>
        ))}
      </fieldset>
      {resolution === "REPLACED" && applianceName && (
        <label className="flex min-h-11 items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            name="retireAppliance"
            defaultChecked
            className="mt-0.5 size-5 shrink-0 accent-accent"
          />
          {text.retireAppliance(applianceName)}
        </label>
      )}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-end gap-2.5">
          <div className="flex min-w-0 flex-1 flex-col">
            <Input
              label={text.costLabel}
              name="costRon"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              className="tabular-nums"
            />
          </div>
          <label className="flex min-w-0 flex-[1.4] flex-col gap-1.5">
            <span className="text-[15px] font-semibold">
              {text.handymanLabel}
            </span>
            <select
              name="resolvedByHandymanId"
              defaultValue={lastMessagedHandymanId ?? ""}
              className="h-13 min-w-0 rounded-2xl border-r-12 border-transparent bg-field pl-3 text-base"
            >
              <option value="">{text.noHandyman}</option>
              {handymen.map((handyman) => (
                <option key={handyman.id} value={handyman.id}>
                  {handyman.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {estimates.map((estimate) => (
          <p key={estimate} className="text-sm text-muted tabular-nums">
            {estimate}
          </p>
        ))}
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-[15px] font-semibold">{text.costNoteLabel}</span>
        <textarea
          name="costNote"
          maxLength={1000}
          rows={2}
          className="min-w-0 rounded-2xl bg-field px-4 py-3 text-base"
        />
      </label>
      {error && <p className="text-sm text-attention-text">{error}</p>}
      <Button type="submit" disabled={isPending} className="w-full">
        {text.closeIssue}
      </Button>
    </Form>
  );
}
