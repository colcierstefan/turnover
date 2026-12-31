"use client";

import { useActionState, useState } from "react";

import type { DocumentReviewRowDraft } from "@turnover/core/appliance/utils/document-review.utils";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import Form from "@/components/form";
import Input from "@/components/input";
import { saveDocumentReview } from "@/features/appliance/actions/document.actions";
import ApplianceFields from "@/features/appliance/components/appliance/appliance-fields";
import DocumentDiscardButton from "@/features/appliance/components/document/document-discard-button";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function DocumentReviewForm({
  documentId,
  rows,
  canSkipRows,
  extractedLabel,
  language,
}: Readonly<{
  documentId: string;
  rows: ReadonlyArray<DocumentReviewRowDraft>;
  canSkipRows: boolean;
  extractedLabel: string;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language];
  const [error, formAction, isPending] = useActionState(
    saveDocumentReview,
    null,
  );
  const [acceptedRows, setAcceptedRows] = useState(() => rows.map(() => true));

  return (
    <Form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="documentId" value={documentId} />
      {rows.map((row, index) => (
        <section
          key={index}
          className="flex flex-col gap-3 rounded-[20px] bg-surface p-4 [--color-field:var(--color-background)]"
        >
          {(row.description || rows.length > 1) && (
            <div className="flex items-baseline justify-between gap-3">
              {row.description && (
                <h2 className="text-title">{row.description}</h2>
              )}
              {rows.length > 1 && (
                <span className="ml-auto shrink-0 text-sm text-muted">
                  {text.documentReview.rowPosition(index + 1, rows.length)}
                </span>
              )}
            </div>
          )}
          {canSkipRows && (
            <label className="flex min-h-11 items-center gap-3 text-[15px] font-medium">
              <input
                type="checkbox"
                className="size-5 accent-accent"
                checked={acceptedRows[index]}
                onChange={(event) =>
                  setAcceptedRows((current) =>
                    current.map((isAccepted, rowIndex) =>
                      rowIndex === index ? event.target.checked : isAccepted,
                    ),
                  )
                }
              />
              {text.documentReview.addThisAppliance}
            </label>
          )}
          <fieldset
            disabled={!acceptedRows[index]}
            className="flex flex-col gap-3 disabled:opacity-40"
          >
            {row.quantity > 1 ? (
              <Input
                label={text.documentReview.howManyToAdd(row.quantity)}
                name={`rows.${index}.count`}
                type="number"
                min="1"
                max="20"
                defaultValue={row.quantity}
              />
            ) : (
              <input type="hidden" name={`rows.${index}.count`} value="1" />
            )}
            <ApplianceFields
              namePrefix={`rows.${index}.`}
              values={row.values}
              extractedFields={row.extractedFields}
              extractedLabel={extractedLabel}
              language={language}
            />
          </fieldset>
        </section>
      ))}
      {error && <p className="text-sm text-attention-text">{error}</p>}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-background pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-md gap-2.5 px-4 pt-3 pb-6">
          <DocumentDiscardButton documentId={documentId} language={language} />
          <Button type="submit" disabled={isPending} className="flex-1">
            {text.save}
          </Button>
        </div>
      </div>
    </Form>
  );
}
