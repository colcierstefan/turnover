"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import type { ReachedAiLimit } from "@turnover/core/ai-usage/types/ai-usage.types";
import type { HandymanTrade } from "@turnover/core/handyman/constants/handyman.constants";
import type { HandymanMessageRecipient } from "@turnover/core/handyman/schemas/handyman.schema";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import { BUTTON_CLASSES } from "@/components/button.constants";
import PageSceneHeader from "@/components/page-scene-header";
import ToolboxDrawing from "@/components/toolbox-drawing";
import { draftHandymanMessage } from "@/features/handyman/actions/handyman.actions";
import HandymanMessageEditor from "@/features/handyman/components/contact/handyman-message-editor";
import HandymanRecipientPicker from "@/features/handyman/components/contact/handyman-recipient-picker";
import HandymanSaveRecipientForm from "@/features/handyman/components/contact/handyman-save-recipient-form";
import HandymanSharePhotosButton from "@/features/handyman/components/contact/handyman-share-photos-button";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

type Draft = Readonly<{
  recipient: HandymanMessageRecipient;
  phone: string | null;
  recipientLabel: string | null;
  textRo: string;
  textEn: string | null;
  reachedLimit: ReachedAiLimit | null;
}>;

type SentMessage = Readonly<{
  id: string;
  recipient: HandymanMessageRecipient;
  isSavedHandyman: boolean;
}>;

export default function HandymanMessageComposer({
  issueId,
  handymen,
  preferredTrade,
  isUnderWarranty,
  photoUrls,
  back,
  visitHref,
  language,
}: Readonly<{
  issueId: string;
  handymen: ReadonlyArray<{
    id: string;
    name: string;
    phone: string;
    trades: ReadonlyArray<HandymanTrade>;
  }>;
  preferredTrade: HandymanTrade | null;
  isUnderWarranty: boolean;
  photoUrls: ReadonlyArray<string>;
  back: { href: string; label: string };
  visitHref: string | null;
  language: UserLanguage;
}>) {
  const { handymanContact: text, nextStep: nextStepText } =
    MANAGER_TEXT[language];
  const [draft, setDraft] = useState<Draft | null>(null);
  const [sentMessage, setSentMessage] = useState<SentMessage | null>(null);
  const [isDrafting, startDrafting] = useTransition();
  const [hasDraftFailed, setHasDraftFailed] = useState(false);

  const writeDraft = (
    recipient: HandymanMessageRecipient,
    phone: string | null,
    recipientLabel: string | null,
  ) =>
    startDrafting(async () => {
      setHasDraftFailed(false);
      try {
        const { textRo, textEn, reachedLimit } = await draftHandymanMessage({
          issueId,
          recipient,
        });
        setDraft({
          recipient,
          phone,
          recipientLabel,
          textRo,
          textEn,
          reachedLimit,
        });
      } catch {
        setHasDraftFailed(true);
      }
    });

  const startOver = () => {
    setDraft(null);
    setSentMessage(null);
  };

  const sharePhotosButton = (
    <HandymanSharePhotosButton photoUrls={photoUrls} language={language} />
  );

  return (
    <main className="flex flex-1 flex-col pb-28">
      <PageSceneHeader back={back}>
        <div className="flex min-h-28 items-end justify-between gap-3">
          <h1 className="min-w-0 flex-1 self-center pt-3 pb-5 text-[34px] leading-[1.04] font-semibold tracking-[-0.04em] text-balance break-words">
            {draft
              ? text.messageTitle(
                  draft.recipientLabel === draft.phone
                    ? null
                    : draft.recipientLabel,
                )
              : text.title}
          </h1>
          <ToolboxDrawing className="-mr-7 -mb-1 h-25 w-33 shrink-0" />
        </div>
      </PageSceneHeader>
      <div className="mx-auto flex w-full max-w-md flex-col gap-3.5 px-4 pt-4.5">
        {isUnderWarranty && (
          <p className="rounded-2xl bg-attention-tint p-3 text-sm text-attention-text">
            {text.warrantyHint}
          </p>
        )}
        {sentMessage ? (
          <>
            {visitHref && (
              <Link href={visitHref} className={BUTTON_CLASSES.primary}>
                {nextStepText.setVisit}
              </Link>
            )}
            <Button type="button" variant="secondary" onClick={startOver}>
              {text.changeRecipient}
            </Button>
            {sentMessage.recipient.kind === "PHONE" &&
              !sentMessage.isSavedHandyman && (
                <HandymanSaveRecipientForm
                  handymanMessageId={sentMessage.id}
                  name={sentMessage.recipient.name}
                  phone={sentMessage.recipient.phone}
                  trade={preferredTrade}
                  language={language}
                />
              )}
            {sharePhotosButton}
          </>
        ) : draft ? (
          <HandymanMessageEditor
            issueId={issueId}
            draft={draft}
            language={language}
            onSent={(message) =>
              setSentMessage({
                id: message.id,
                recipient: draft.recipient,
                isSavedHandyman: message.handymanId !== null,
              })
            }
            onChangeRecipient={startOver}
          >
            {sharePhotosButton}
          </HandymanMessageEditor>
        ) : (
          <>
            <HandymanRecipientPicker
              handymen={handymen}
              preferredTrade={preferredTrade}
              isDrafting={isDrafting}
              language={language}
              onPick={writeDraft}
            />
            {isDrafting && (
              <p role="status" className="text-sm text-muted">
                {text.drafting}
              </p>
            )}
            {hasDraftFailed && (
              <p className="text-sm text-attention-text">{text.draftFailed}</p>
            )}
            {sharePhotosButton}
          </>
        )}
      </div>
    </main>
  );
}
