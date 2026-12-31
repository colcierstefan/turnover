"use client";

import { useState, useTransition } from "react";

import type { ReachedAiLimit } from "@turnover/core/ai-usage/types/ai-usage.types";
import type { HandymanMessageRecipient } from "@turnover/core/handyman/schemas/handyman.schema";
import { formatPhoneNumber } from "@turnover/core/handyman/utils/handyman-phone.utils";
import { buildWhatsAppUrl } from "@turnover/core/handyman/utils/handyman-whatsapp.utils";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import AiLimitNote from "@/components/ai-limit-note";
import Button from "@/components/button";
import {
  recordHandymanMessage,
  translateHandymanMessage,
} from "@/features/handyman/actions/handyman.actions";
import HandymanAvatar from "@/features/handyman/components/handyman/handyman-avatar";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const TEXTAREA_CLASSES =
  "rounded-[14px] border-[1.5px] border-line-strong bg-surface px-3.5 py-3 text-base leading-[22px] text-foreground read-only:bg-surface-muted focus:border-accent focus:outline-none";

const LABEL_CLASSES = "text-[13px] font-semibold text-foreground-soft";

const WHATSAPP_BUTTON_CLASSES =
  "flex min-h-[54px] items-center justify-center gap-2 rounded-[14px] bg-whatsapp px-5 text-base font-semibold text-white";

export default function HandymanMessageEditor({
  issueId,
  draft,
  language,
  onSent,
  onChangeRecipient,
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
}>) {
  const text = MANAGER_TEXT[language].handymanContact;
  const [textRo, setTextRo] = useState(draft.textRo);
  const [textEn, setTextEn] = useState(draft.textEn);
  const [isRomanianOutdated, setIsRomanianOutdated] = useState(false);
  const [reachedTranslationLimit, setReachedTranslationLimit] =
    useState<ReachedAiLimit | null>(null);
  const [isTranslating, startTranslating] = useTransition();
  const [isRecording, startRecording] = useTransition();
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
      <div className="flex items-center gap-3 rounded-[14px] border border-line bg-surface p-3">
        <HandymanAvatar
          name={
            draft.recipient.kind === "PHONE"
              ? draft.recipient.name
              : draft.recipientLabel
          }
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-base leading-[22px] font-semibold">
            {draft.recipientLabel ?? text.messageToChosenChat}
          </span>
          {draft.phone && draft.phone !== draft.recipientLabel && (
            <span className="text-[13px] leading-[18px] text-muted tabular-nums">
              {formatPhoneNumber(draft.phone)}
            </span>
          )}
        </span>
        <button
          type="button"
          onClick={onChangeRecipient}
          className="-mr-1 flex min-h-11 items-center px-1 text-[13px] font-semibold text-accent-strong"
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
            rows={8}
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
              rows={8}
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
                  rows={8}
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
                  {text.romanianPreviewLabel}
                </span>
                <div className="rounded-2xl bg-whatsapp-chat p-3">
                  <p
                    className={`ml-6 rounded-[14px] rounded-br-[4px] bg-whatsapp-bubble px-3 py-2.5 text-sm leading-5 whitespace-pre-wrap text-foreground ${isRomanianOutdated ? "opacity-50" : ""}`}
                  >
                    {textRo}
                  </p>
                </div>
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
      <div className="flex flex-col gap-2">
        {canSend ? (
          <a
            href={buildWhatsAppUrl(draft.phone, textRo)}
            target="_blank"
            rel="noreferrer"
            onClick={recordOpened}
            aria-disabled={isRecording}
            className={WHATSAPP_BUTTON_CLASSES}
          >
            <WhatsAppIcon />
            {text.openInWhatsApp}
          </a>
        ) : (
          <button
            type="button"
            disabled
            className={`${WHATSAPP_BUTTON_CLASSES} opacity-50`}
          >
            <WhatsAppIcon />
            {text.openInWhatsApp}
          </button>
        )}
        <p className="text-center text-xs text-muted">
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
