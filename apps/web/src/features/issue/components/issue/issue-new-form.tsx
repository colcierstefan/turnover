"use client";

import { useActionState } from "react";

import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import { REPORT_PHOTO_CONTENT_TYPES } from "@turnover/core/issue/constants/issue.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import Form from "@/components/form";
import { reportIssue } from "@/features/issue/actions/issue.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const LABEL_CLASS = "text-[13px] font-semibold text-foreground-soft";

export default function IssueNewForm({
  unitId,
  appliances,
  language,
}: Readonly<{
  unitId: string;
  appliances: ReadonlyArray<{
    id: string;
    category: ApplianceCategory;
    brand: string | null;
    model: string | null;
  }>;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language];
  const [error, formAction, isPending] = useActionState(reportIssue, null);

  return (
    <Form action={formAction} className="flex flex-col gap-3.5">
      <input type="hidden" name="unitId" value={unitId} />
      <label className="flex flex-col gap-1.5">
        <span className={LABEL_CLASS}>{text.newIssue.descriptionLabel}</span>
        <textarea
          name="description"
          required
          maxLength={2000}
          rows={4}
          placeholder={text.newIssue.descriptionPlaceholder}
          className="min-w-0 rounded-xl border-[1.5px] border-line-strong bg-surface px-3.5 py-3 text-base text-foreground focus:border-accent focus:outline-none"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={LABEL_CLASS}>{text.newIssue.applianceLabel}</span>
        <select
          name="applianceId"
          defaultValue=""
          className="h-12 min-w-0 rounded-xl border-[1.5px] border-line-strong bg-surface px-2.5 text-base text-foreground focus:border-accent focus:outline-none"
        >
          <option value="">{text.newIssue.noAppliance}</option>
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
      <label className="flex flex-col gap-1.5">
        <span className={LABEL_CLASS}>{text.newIssue.photosLabel}</span>
        <input
          type="file"
          name="photos"
          multiple
          accept={REPORT_PHOTO_CONTENT_TYPES.join(",")}
          className="text-sm text-foreground-soft file:mr-3 file:min-h-11 file:rounded-xl file:border-[1.5px] file:border-line-strong file:bg-surface file:px-4 file:text-sm file:font-semibold file:text-foreground"
        />
      </label>
      {error && <p className="text-sm text-emergency-text">{error}</p>}
      <Button type="submit" disabled={isPending}>
        {isPending ? text.newIssue.submitting : text.newIssue.submit}
      </Button>
    </Form>
  );
}
