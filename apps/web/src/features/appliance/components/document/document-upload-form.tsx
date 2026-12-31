"use client";

import { useActionState, useState } from "react";

import { MAX_UPLOAD_BYTES } from "@turnover/core/appliance/constants/appliance.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import Form from "@/components/form";
import { uploadDocument } from "@/features/appliance/actions/document.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function DocumentUploadForm({
  unitId,
  kind,
  accept,
  pickLabel,
  submitLabel,
  pendingLabel,
  language,
}: Readonly<{
  unitId: string;
  kind: "LABEL_PHOTO" | "INVOICE";
  accept: string;
  pickLabel: string;
  submitLabel: string;
  pendingLabel: string;
  language: UserLanguage;
}>) {
  const [error, formAction, isPending] = useActionState(uploadDocument, null);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <Form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="unitId" value={unitId} />
      <input type="hidden" name="kind" value={kind} />
      <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl bg-field p-4 text-center has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
        <svg
          width="28"
          height="28"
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
        <span className="text-[15px] font-semibold text-accent">
          {pickLabel}
        </span>
        {fileName && (
          <span className="text-[13px] break-all text-muted">{fileName}</span>
        )}
        <input
          type="file"
          name="file"
          accept={accept}
          required
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            setFileName(file?.name ?? null);
            setSizeError(
              file && file.size > MAX_UPLOAD_BYTES
                ? MANAGER_TEXT[language].newAppliance.fileTooLarge
                : null,
            );
          }}
        />
      </label>
      {(sizeError ?? error) && (
        <p className="text-sm text-attention-text">{sizeError ?? error}</p>
      )}
      <Button type="submit" disabled={isPending || sizeError !== null}>
        {isPending ? pendingLabel : submitLabel}
      </Button>
    </Form>
  );
}
