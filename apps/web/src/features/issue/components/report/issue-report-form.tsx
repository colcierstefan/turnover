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
import Form from "@/components/form";
import Input from "@/components/input";
import { submitIssueReport } from "@/features/issue/actions/issue-report.actions";

const SUITCASE_ICON =
  "M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M4 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM8 7v13M16 7v13";
const SPARKLE_ICON =
  "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z";

export default function IssueReportForm({
  reportToken,
  language,
  contactPhone,
  onStep,
}: Readonly<{
  reportToken: string;
  language: ReporterLanguage;
  contactPhone: string | null;
  onStep: (step: IssueReportStep) => void;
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
        onStep(result.step);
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
      <div className="flex flex-col gap-2">
        <span id="report-photos-label" className="text-sm font-semibold">
          {text.photosLabel}
        </span>
        <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-dashed border-line-strong bg-surface p-4 text-center has-focus-visible:border-accent">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-accent"
          >
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
          </svg>
          <span className="text-[15px] font-semibold text-accent-strong">
            {text.addPhotos}
          </span>
          <input
            type="file"
            name="photos"
            multiple
            accept={REPORT_PHOTO_CONTENT_TYPES.join(",")}
            aria-describedby="report-photos-label"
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
        {photos.length > 0 && (
          <ul className="grid grid-cols-3 gap-2.5">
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
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">{text.roleLabel}</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {(["GUEST", "CLEANER"] as const).map((role) => (
            <label
              key={role}
              className="flex min-h-14 cursor-pointer items-center gap-2.5 rounded-[14px] border-[1.5px] border-line bg-surface px-3.5 text-[15px] font-semibold text-foreground-soft has-checked:border-accent has-checked:bg-accent-tint has-checked:text-accent-strong has-focus-visible:outline-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="reporterRole"
                value={role}
                defaultChecked={role === "GUEST"}
                className="sr-only"
              />
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="shrink-0"
              >
                <path d={role === "GUEST" ? SUITCASE_ICON : SPARKLE_ICON} />
              </svg>
              {role === "GUEST" ? text.guest : text.cleaner}
            </label>
          ))}
        </div>
      </fieldset>
      <Input label={text.nameLabel} name="reporterName" maxLength={100} />
      {photoError && (
        <p className="text-sm text-emergency-text">{photoError}</p>
      )}
      {!photoError && error && (
        <div className="flex flex-col gap-2.5">
          <p className="text-sm text-emergency-text">
            {error === "TOO_MANY_REPORTS"
              ? text.tooManyReports
              : text.sendFailed}
          </p>
          {error === "TOO_MANY_REPORTS" && contactPhone && (
            <a
              href={`tel:${contactPhone.replace(/\s/g, "")}`}
              className="flex min-h-12 items-center justify-center rounded-xl border-[1.5px] border-accent bg-surface px-5 text-[15px] font-semibold text-accent-strong"
            >
              {text.callHost}: {contactPhone}
            </a>
          )}
        </div>
      )}
      <Button
        type="submit"
        disabled={isPending || photoError !== null}
        className="mt-auto w-full"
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
