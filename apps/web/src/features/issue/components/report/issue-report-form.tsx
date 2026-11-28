"use client";

import { useActionState, useState } from "react";

import { ISSUE_REPORT_TEXT } from "@turnover/core/issue/constants/issue-report-text.constants";
import {
  MAX_REPORT_PHOTO_BYTES,
  MAX_REPORT_PHOTOS,
  REPORT_PHOTO_CONTENT_TYPES,
  type ReporterLanguage,
} from "@turnover/core/issue/constants/issue.constants";
import type { IssueReportStep } from "@turnover/core/issue/types/issue-report.types";

import Button from "@/components/button";
import Input from "@/components/input";
import { submitIssueReport } from "@/features/issue/actions/issue-report.actions";

export default function IssueReportForm({
  reportToken,
  language,
  onStep,
}: Readonly<{
  reportToken: string;
  language: ReporterLanguage;
  onStep: (step: IssueReportStep) => void;
}>) {
  const text = ISSUE_REPORT_TEXT[language];
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [error, formAction, isPending] = useActionState(
    async (_previousError: string | null, formData: FormData) => {
      try {
        const result = await submitIssueReport(formData);
        if ("error" in result) {
          return result.error === "TOO_MANY_REPORTS"
            ? text.tooManyReports
            : text.sendFailed;
        }
        onStep(result.step);
        return null;
      } catch {
        return text.sendFailed;
      }
    },
    null,
  );

  return (
    <form action={formAction} className="flex flex-1 flex-col gap-5">
      <input type="hidden" name="reportToken" value={reportToken} />
      <input type="hidden" name="reporterLanguage" value={language} />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">{text.roleLabel}</legend>
        <div className="flex gap-[3px] rounded-xl bg-surface-muted p-[3px]">
          {(["GUEST", "CLEANER"] as const).map((role) => (
            <label
              key={role}
              className="flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-lg border border-transparent px-3 text-center text-sm font-semibold text-muted has-checked:border-line has-checked:bg-surface has-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="reporterRole"
                value={role}
                defaultChecked={role === "GUEST"}
                className="sr-only"
              />
              {role === "GUEST" ? text.guest : text.cleaner}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">{text.descriptionLabel}</span>
        <textarea
          name="description"
          required
          maxLength={2000}
          rows={5}
          placeholder={text.descriptionPlaceholder}
          className="min-h-32 resize-none rounded-[14px] border-[1.5px] border-line-strong bg-surface p-3.5 text-base leading-6 text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
        />
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">{text.photosLabel}</span>
        <input
          type="file"
          name="photos"
          multiple
          accept={REPORT_PHOTO_CONTENT_TYPES.join(",")}
          className="min-h-21 w-full cursor-pointer rounded-[14px] border-[1.5px] border-dashed border-line-strong bg-surface p-3.5 text-sm text-foreground-soft file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-xl file:border-[1.5px] file:border-accent file:bg-surface file:px-4 file:text-sm file:font-semibold file:text-accent-strong focus-visible:border-accent focus-visible:outline-none"
          onChange={(event) =>
            setPhotoError(
              checkPhotos(Array.from(event.target.files ?? []), text),
            )
          }
        />
      </label>
      <Input label={text.nameLabel} name="reporterName" maxLength={100} />
      {(photoError ?? error) && (
        <p className="text-sm text-emergency-text">{photoError ?? error}</p>
      )}
      <Button
        type="submit"
        disabled={isPending || photoError !== null}
        className="mt-auto w-full"
      >
        {isPending ? text.sending : text.submit}
      </Button>
    </form>
  );
}

const checkPhotos = (
  photos: ReadonlyArray<File>,
  text: (typeof ISSUE_REPORT_TEXT)[ReporterLanguage],
) => {
  if (photos.length > MAX_REPORT_PHOTOS) return text.tooManyPhotos;
  if (
    photos.some(
      (photo) =>
        !(REPORT_PHOTO_CONTENT_TYPES as ReadonlyArray<string>).includes(
          photo.type,
        ),
    )
  ) {
    return text.photoNotSupported;
  }
  if (photos.some((photo) => photo.size > MAX_REPORT_PHOTO_BYTES)) {
    return text.photoTooLarge;
  }
  return null;
};
