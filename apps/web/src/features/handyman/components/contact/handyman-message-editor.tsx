"use client";

import { useState, useTransition, type ReactNode } from "react";

import type { ReachedAiLimit } from "@turnover/core/ai-usage/types/ai-usage.types";
import type { HandymanMessageRecipient } from "@turnover/core/handyman/schemas/handyman.schema";
import { formatPhoneNumber } from "@turnover/core/handyman/utils/handyman-phone.utils";
import { buildWhatsAppUrl } from "@turnover/core/handyman/utils/handyman-whatsapp.utils";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import AiLimitNote from "@/components/ai-limit-note";
import Button from "@/components/button";
import { BUTTON_CLASSES } from "@/components/button.constants";
import {
  recordHandymanMessage,
  translateHandymanMessage,
} from "@/features/handyman/actions/handyman.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const TEXTAREA_CLASSES =
  "field-sizing-content min-h-30 rounded-2xl bg-field px-4 py-3 text-base leading-[22px] read-only:text-muted";

const LABEL_CLASSES = "text-[15px] font-semibold";

export default function HandymanMessageEditor({
  issueId,
  draft,
  language,
  onSent,
  onChangeRecipient,
  children,
}: Readonly<{
  issueId: string;
  draft: Readonly<{
    recipient: HandymanMessageRecipient;
    phone: string | null;
    recipientLabel: string | null;
    textRo: string;
    textEn: string | null;
    reachedLimit: ReachedAiLimit | null;
  }>;
  language: UserLanguage;
  onSent: (
    message: Readonly<{ id: string; handymanId: string | null }>,
  ) => void;
  onChangeRecipient: () => void;
  children: ReactNode;
}>) {
  const text = MANAGER_TEXT[language].handymanContact;
  const [textRo, setTextRo] = useState(draft.textRo);
  const [textEn, setTextEn] = useState(draft.textEn);
  const [isRomanianOutdated, setIsRomanianOutdated] = useState(false);
  const [reachedTranslationLimit, setReachedTranslationLimit] =
    useState<ReachedAiLimit | null>(null);
  const [isTranslating, startTranslating] = useTransition();
  const [isRecording, startRecording] = useTransition();
  const recipientName =
    draft.recipient.kind === "PHONE"
      ? draft.recipient.name
      : draft.recipientLabel;
  const canSend = !isRomanianOutdated && textRo.trim() !== "";

  const updateRomanian = () =>
    startTranslating(async () => {
      if (textEn === null) return;
      const translation = await translateHandymanMessage({ textEn });
      if (translation.reachedLimit) {
        setReachedTranslationLimit(translation.reachedLimit);
        return;
      }
      setTextRo(translation.textRo);
      setIsRomanianOutdated(false);
    });

  const recordOpened = () =>
    startRecording(async () => {
      onSent(
        await recordHandymanMessage({
          issueId,
          recipient: draft.recipient,
          textRo,
          textEn,
        }),
      );
    });

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 text-[15px] break-words text-muted tabular-nums">
          {draft.phone
            ? formatPhoneNumber(draft.phone)
            : text.messageToChosenChat}
        </p>
        <button
          type="button"
          onClick={onChangeRecipient}
          className="flex min-h-11 shrink-0 items-center px-1 text-[15px] font-semibold text-accent"
        >
          {text.change}
        </button>
      </div>
      {draft.reachedLimit && (
        <AiLimitNote
          topic="handymanDraft"
          reachedLimit={draft.reachedLimit}
          language={language}
        />
      )}
      {textEn === null ? (
        <label className="flex flex-col gap-1.5">
          <span className={LABEL_CLASSES}>{text.messageRoLabel}</span>
          <textarea
            value={textRo}
            maxLength={2000}
            onChange={(event) => setTextRo(event.target.value)}
            className={TEXTAREA_CLASSES}
          />
        </label>
      ) : (
        <>
          <label className="flex flex-col gap-1.5">
            <span className={LABEL_CLASSES}>
              {reachedTranslationLimit
                ? text.messageEnReadOnlyLabel
                : text.messageEnLabel}
            </span>
            <textarea
              value={textEn}
              maxLength={2000}
              readOnly={reachedTranslationLimit !== null}
              onChange={(event) => {
                setTextEn(event.target.value);
                setIsRomanianOutdated(true);
              }}
              className={TEXTAREA_CLASSES}
            />
          </label>
          {reachedTranslationLimit ? (
            <>
              <AiLimitNote
                topic="handymanTranslation"
                reachedLimit={reachedTranslationLimit}
                language={language}
              />
              <label className="flex flex-col gap-1.5">
                <span className={LABEL_CLASSES}>{text.messageRoLabel}</span>
                <textarea
                  value={textRo}
                  maxLength={2000}
                  onChange={(event) => {
                    setTextRo(event.target.value);
                    setIsRomanianOutdated(false);
                  }}
                  className={TEXTAREA_CLASSES}
                />
              </label>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                <span className={LABEL_CLASSES}>
                  {text.romanianPreviewLabel(recipientName)}
                </span>
                <p
                  lang="ro"
                  className={`rounded-2xl rounded-br-[4px] bg-accent px-4 py-3 text-base leading-[22px] break-words whitespace-pre-wrap text-white ${isRomanianOutdated ? "opacity-50" : ""}`}
                >
                  {textRo}
                </p>
              </div>
              {isRomanianOutdated && (
                <p className="text-sm text-attention-text">
                  {text.romanianOutdated}
                </p>
              )}
              <Button
                type="button"
                variant="secondary"
                disabled={
                  !isRomanianOutdated || isTranslating || !textEn.trim()
                }
                onClick={updateRomanian}
              >
                {isTranslating ? text.updatingRomanian : text.updateRomanian}
              </Button>
            </>
          )}
        </>
      )}
      {children}
      <div className="flex flex-col gap-2">
        {canSend ? (
          <a
            href={buildWhatsAppUrl(draft.phone, textRo)}
            target="_blank"
            rel="noreferrer"
            onClick={recordOpened}
            aria-disabled={isRecording}
            className={BUTTON_CLASSES.primary}
          >
            <WhatsAppIcon />
            {text.openInWhatsApp}
          </a>
        ) : (
          <Button type="button" disabled>
            <WhatsAppIcon />
            {text.openInWhatsApp}
          </Button>
        )}
        <p className="text-center text-[13px] text-muted">
          {text.savedInHistoryHint}
        </p>
      </div>
    </div>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
