import { Suspense } from "react";

import aiUsageService from "@turnover/core/ai-usage/services/ai-usage.service";
import documentService from "@turnover/core/appliance/services/document.service";
import unitService from "@turnover/core/unit/services/unit.service";

import AiLimitNote from "@/components/ai-limit-note";
import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import PageHeader from "@/components/page-header";
import DocumentReviewForm from "@/features/appliance/components/document/document-review-form";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";
import { orNotFound } from "@/server/not-found.server";

export default function DocumentReviewPage({
  params,
}: PageProps<"/units/[unitId]/documents/[documentId]/review">) {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <DocumentReview params={params} />
    </Suspense>
  );
}

async function DocumentReview({
  params,
}: Readonly<{
  params: PageProps<"/units/[unitId]/documents/[documentId]/review">["params"];
}>) {
  const { unitId, documentId } = await params;
  const { user, membership } = await getSignedInMembership(
    `/units/${unitId}/documents/${documentId}/review`,
  );
  const review = await orNotFound(
    documentService.getDocumentReview(user.id, documentId),
  );
  const { document } = review;
  const unit = await unitService.getUnit(user.id, document.unitId);
  const fileUrl = `/units/${document.unitId}/documents/${document.id}`;
  const isInvoice = document.kind === "INVOICE";
  const isImage = document.contentType.startsWith("image/");
  const text = MANAGER_TEXT[user.language];
  const purchaseDateFormat = new Intl.DateTimeFormat(text.locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const header = (
    <PageHeader
      title={
        isInvoice
          ? text.documentReview.titleInvoice
          : text.documentReview.titleLabel
      }
      back={{ href: `/units/${document.unitId}`, label: unit.name }}
    />
  );
  const filePreview = (
    <a
      href={fileUrl}
      target="_blank"
      rel="noreferrer"
      className="flex h-14 w-21 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-muted text-accent-strong"
    >
      {isImage ? (
        /* eslint-disable-next-line @next/next/no-img-element -- private file streamed by our own route */
        <img
          src={fileUrl}
          alt={text.documentReview.uploadedFileAlt}
          className="size-full object-cover"
        />
      ) : (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          role="img"
          aria-label={text.documentReview.openFile}
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8" />
        </svg>
      )}
    </a>
  );

  if (document.reviewedAt) {
    return (
      <>
        <AppTabBar language={user.language} />
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pt-2 pb-28">
          {header}
          <div className="flex items-center gap-3 rounded-[14px] border border-line bg-surface p-2.5">
            {filePreview}
            <p className="text-sm text-foreground-soft">
              {text.documentReview.alreadyReviewed}
            </p>
          </div>
        </main>
      </>
    );
  }

  const reachedLimit =
    document.isReadingSkipped &&
    (await aiUsageService.getReachedLimit(membership.organizationId, "OTHER"));

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pt-2 pb-32">
      {header}
      <div
        className={`flex items-center gap-3 ${reachedLimit ? "" : "rounded-[14px] border border-line bg-surface p-2.5"}`}
      >
        {filePreview}
        <div className="flex min-w-0 flex-col gap-0.5 text-sm">
          {isInvoice && (review.shopName || review.purchaseDate) && (
            <p className="font-semibold">
              {[
                review.shopName,
                review.purchaseDate &&
                  purchaseDateFormat.format(new Date(review.purchaseDate)),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
          {review.isExtracted ? (
            <p className="text-foreground-soft">
              {text.documentReview.checkFields}
            </p>
          ) : reachedLimit ? (
            <AiLimitNote
              topic="documentReading"
              reachedLimit={reachedLimit}
              language={user.language}
            />
          ) : (
            <p className="text-attention-text">
              {text.documentReview.couldNotRead}
            </p>
          )}
        </div>
      </div>
      <DocumentReviewForm
        documentId={document.id}
        rows={review.rows}
        canSkipRows={isInvoice}
        extractedLabel={
          isInvoice
            ? text.documentReview.readFromInvoice
            : text.documentReview.readFromPhoto
        }
        language={user.language}
      />
    </main>
  );
}
