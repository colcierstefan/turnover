import Link from "next/link";

import type { DocumentKind } from "@turnover/core/appliance/constants/appliance.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { BUTTON_CLASSES } from "@/components/button.constants";
import DocumentDiscardButton from "@/features/appliance/components/document/document-discard-button";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function DocumentUnreviewedList({
  unitId,
  documents,
  language,
}: Readonly<{
  unitId: string;
  documents: ReadonlyArray<{ id: string; kind: DocumentKind; createdAt: Date }>;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language];
  const dateFormat = new Intl.DateTimeFormat(text.locale, {
    dateStyle: "medium",
    timeZone: "Europe/Bucharest",
  });

  return (
    <ul className="flex flex-col divide-y divide-line">
      {documents.map((document) => (
        <li key={document.id} className="flex flex-col gap-3 py-3">
          <div className="min-w-0">
            <p className="text-[15px] font-semibold">
              {text.appliance.documentKinds[document.kind]}
            </p>
            <p className="text-sm text-muted">
              {text.documentReview.uploadedOn(
                dateFormat.format(document.createdAt),
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/units/${unitId}/documents/${document.id}/review`}
              className={`${BUTTON_CLASSES.primary} flex-1`}
            >
              {text.documentReview.review}
            </Link>
            <DocumentDiscardButton
              documentId={document.id}
              language={language}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
