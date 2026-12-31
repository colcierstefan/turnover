"use client";

import { useActionState, useRef, useState } from "react";

import { ISSUE_REPORT_TEXT } from "@turnover/core/issue/constants/issue-report-text.constants";
import {
  MAX_REPORT_PHOTO_BYTES,
  MAX_REPORT_PHOTOS,
  REPORT_PHOTO_CONTENT_TYPES,
  type ReporterLanguage,
} from "@turnover/core/issue/constants/issue.constants";
import type { IssueReportStep } from "@turnover/core/issue/types/issue-report.types";

import Button from "@/components/button";
import { BUTTON_CLASSES } from "@/components/button.constants";
import Form from "@/components/form";
import Input from "@/components/input";
import { submitIssueReport } from "@/features/issue/actions/issue-report.actions";
import IssueReportAppliancePicker, {
  type ReportableAppliance,
} from "@/features/issue/components/report/issue-report-appliance-picker";

export default function IssueReportForm({
  reportToken,
  language,
  contactPhone,
  appliances,
  onStep,
}: Readonly<{
  reportToken: string;
  language: ReporterLanguage;
  contactPhone: string | null;
  appliances: ReadonlyArray<ReportableAppliance>;
  onStep: (step: IssueReportStep, applianceCategory: string) => void;
}>) {
  const text = ISSUE_REPORT_TEXT[language];
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<
    ReadonlyArray<{ file: File; previewUrl: string }>
  >([]);
  const photoInput = useRef<HTMLInputElement>(null);
  const updatePhotos = (
    nextPhotos: ReadonlyArray<{ file: File; previewUrl: string }>,
  ) => {
    const files = new DataTransfer();
    for (const photo of nextPhotos) files.items.add(photo.file);
    if (photoInput.current) photoInput.current.files = files.files;
    setPhotos(nextPhotos);
    setPhotoError(
      checkPhotos(
        nextPhotos.map((photo) => photo.file),
        text,
      ),
    );
  };
  const [error, formAction, isPending] = useActionState(
    async (
      _previousError: "TOO_MANY_REPORTS" | "FAILED" | null,
      formData: FormData,
    ) => {
      try {
        const result = await submitIssueReport(formData);
        if ("error" in result) return result.error;
        onStep(result.step, String(formData.get("applianceCategory") ?? ""));
        return null;
      } catch {
        return "FAILED" as const;
      }
    },
    null,
  );

  return (
    <Form action={formAction} className="flex flex-1 flex-col gap-5">
      <input type="hidden" name="reportToken" value={reportToken} />
      <input type="hidden" name="reporterLanguage" value={language} />
      {appliances.length > 0 && (
        <IssueReportAppliancePicker
          label={text.applianceLabel}
          somethingElseLabel={text.somethingElse}
          appliances={appliances}
        />
      )}
      <div className="flex flex-col gap-2">
        <label htmlFor="report-description" className="font-semibold">
          {text.descriptionLabel}
        </label>
        <div className="rounded-2xl bg-field">
          <textarea
            id="report-description"
            name="description"
            required
            maxLength={2000}
            rows={3}
            placeholder={text.descriptionPlaceholder}
            className="block w-full resize-none rounded-2xl px-4 py-3 text-[17px] leading-6"
          />
          {photos.length > 0 && (
            <ul className="grid grid-cols-3 gap-2.5 px-4 pt-1 pb-4">
              {photos.map((photo, index) => (
                <li key={photo.previewUrl} className="relative aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a local blob preview, nothing for next/image to optimize */}
                  <img
                    src={photo.previewUrl}
                    alt=""
                    className="size-full rounded-xl border border-line object-cover"
                  />
                  <button
                    type="button"
                    aria-label={text.removePhoto(index + 1)}
                    className="absolute -top-2 -right-2 flex size-11 items-center justify-center"
                    onClick={() => {
                      URL.revokeObjectURL(photo.previewUrl);
                      updatePhotos(photos.filter((other) => other !== photo));
                    }}
                  >
                    <span className="flex size-7 items-center justify-center rounded-full bg-foreground text-white shadow">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <label className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-b-2xl border-t border-line px-4 font-semibold text-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
            </svg>
            {text.addPhotos}
            <span className="font-normal text-muted">{text.photosLimit}</span>
            <input
              type="file"
              name="photos"
              multiple
              accept={REPORT_PHOTO_CONTENT_TYPES.join(",")}
              ref={photoInput}
              className="sr-only"
              onChange={(event) => {
                const pickedPhotos = Array.from(event.target.files ?? []).map(
                  (file) => ({ file, previewUrl: URL.createObjectURL(file) }),
                );
                updatePhotos([...photos, ...pickedPhotos]);
              }}
            />
          </label>
        </div>
      </div>
      <fieldset>
        <legend className="sr-only">{text.roleLabel}</legend>
        <div className="grid grid-cols-2 rounded-xl bg-surface p-[3px]">
          {(["GUEST", "CLEANER"] as const).map((role) => (
            <label
              key={role}
              className="flex min-h-11 cursor-pointer items-center justify-center rounded-[9px] px-2 text-center text-[15px] font-medium has-checked:bg-white has-checked:font-semibold has-checked:shadow-sm has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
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
      <Input label={text.nameLabel} name="reporterName" maxLength={100} />
      {photoError && (
        <p role="alert" className="text-sm text-attention-text">
          {photoError}
        </p>
      )}
      {!photoError && error && (
        <div role="alert" className="flex flex-col gap-2.5">
          <p className="text-sm text-attention-text">
            {error === "TOO_MANY_REPORTS"
              ? text.tooManyReports
              : text.sendFailed}
          </p>
          {error === "TOO_MANY_REPORTS" && contactPhone && (
            <a
              href={`tel:${contactPhone.replace(/\s/g, "")}`}
              className={BUTTON_CLASSES.secondary}
            >
              {text.callHost}: {contactPhone}
            </a>
          )}
        </div>
      )}
      <Button
        type="submit"
        disabled={isPending || photoError !== null}
        className="mt-auto w-full text-lg"
      >
        {isPending ? text.sending : text.submit}
      </Button>
    </Form>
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
