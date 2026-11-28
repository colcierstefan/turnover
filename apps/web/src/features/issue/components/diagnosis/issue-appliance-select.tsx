"use client";

import { useTransition } from "react";

import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { changeIssueAppliance } from "@/features/issue/actions/issue.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueApplianceSelect({
  issueId,
  applianceId,
  appliances,
  language,
}: Readonly<{
  issueId: string;
  applianceId: string | null;
  appliances: ReadonlyArray<{
    id: string;
    category: ApplianceCategory;
    brand: string | null;
    model: string | null;
  }>;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language];
  const [isPending, startTransition] = useTransition();

  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-semibold text-foreground-soft">
        {text.issue.applianceLabel}
      </span>
      <select
        value={applianceId ?? ""}
        disabled={isPending}
        onChange={(event) => {
          const selected = event.target.value || null;
          startTransition(() =>
            changeIssueAppliance({ issueId, applianceId: selected }),
          );
        }}
        className="h-12 min-w-0 rounded-xl border-[1.5px] border-line-strong bg-surface px-2.5 text-[15px] text-foreground focus:border-accent focus:outline-none disabled:opacity-50"
      >
        <option value="">{text.issue.noAppliance}</option>
        {appliances.map((appliance) => (
          <option key={appliance.id} value={appliance.id}>
            {[
              text.appliance.categories[appliance.category],
              appliance.brand,
              appliance.model,
            ]
              .filter(Boolean)
              .join(" ")}
          </option>
        ))}
      </select>
    </label>
  );
}
