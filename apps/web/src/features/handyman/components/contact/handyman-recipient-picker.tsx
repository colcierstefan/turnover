"use client";

import { useState } from "react";

import type { HandymanTrade } from "@turnover/core/handyman/constants/handyman.constants";
import {
  phoneNumberSchema,
  type HandymanMessageRecipient,
} from "@turnover/core/handyman/schemas/handyman.schema";
import { formatPhoneNumber } from "@turnover/core/handyman/utils/handyman-phone.utils";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import Input from "@/components/input";
import StatusChip from "@/components/status-chip";
import HandymanAvatar from "@/features/handyman/components/handyman/handyman-avatar";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function HandymanRecipientPicker({
  handymen,
  preferredTrade,
  isDrafting,
  language,
  onPick,
}: Readonly<{
  handymen: ReadonlyArray<{
    id: string;
    name: string;
    phone: string;
    trades: ReadonlyArray<HandymanTrade>;
  }>;
  preferredTrade: HandymanTrade | null;
  isDrafting: boolean;
  language: UserLanguage;
  onPick: (
    recipient: HandymanMessageRecipient,
    phone: string | null,
    recipientLabel: string | null,
  ) => void;
}>) {
  const {
    handymanContact: text,
    issue: issueText,
    formErrors,
  } = MANAGER_TEXT[language];
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [isPhoneInvalid, setIsPhoneInvalid] = useState(false);

  const pickTypedPhone = () => {
    const parsed = phoneNumberSchema.safeParse(phone);
    setIsPhoneInvalid(!parsed.success);
    if (!parsed.success) return;
    const recipientName = name.trim() || null;
    onPick(
      { kind: "PHONE", phone: parsed.data, name: recipientName },
      parsed.data,
      recipientName ?? parsed.data,
    );
  };

  return (
    <fieldset disabled={isDrafting} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h3 className="text-[13px] font-semibold text-foreground-soft">
          {text.yourHandymenTitle}
        </h3>
        {handymen.length === 0 ? (
          <p className="text-sm text-muted">{text.noHandymen}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {handymen.map((handyman) => (
              <li key={handyman.id}>
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center gap-3 rounded-[14px] border border-line bg-surface p-3 text-left disabled:opacity-50"
                  onClick={() =>
                    onPick(
                      { kind: "HANDYMAN", handymanId: handyman.id },
                      handyman.phone,
                      handyman.name,
                    )
                  }
                >
                  <HandymanAvatar name={handyman.name} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-base leading-[22px] font-semibold">
                      {handyman.name}
                    </span>
                    <span className="text-[13px] leading-[18px] text-muted">
                      {[
                        ...handyman.trades.map(
                          (trade) => issueText.trades[trade],
                        ),
                        formatPhoneNumber(handyman.phone),
                      ].join(" · ")}
                    </span>
                  </span>
                  {preferredTrade &&
                    handyman.trades.includes(preferredTrade) && (
                      <StatusChip tone="accent">{text.matchesTrade}</StatusChip>
                    )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="text-[13px] font-semibold text-foreground-soft">
          {text.someoneElseTitle}
        </h3>
        <Input
          label={text.phoneLabel}
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />
        <Input
          label={text.nameLabel}
          value={name}
          maxLength={100}
          onChange={(event) => setName(event.target.value)}
        />
        {isPhoneInvalid && (
          <p className="text-sm text-emergency-text">{formErrors.phone}</p>
        )}
        <Button
          type="button"
          variant="secondary"
          disabled={phone.trim() === ""}
          onClick={pickTypedPhone}
        >
          {text.writeMessage}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => onPick({ kind: "WHATSAPP_CHAT" }, null, null)}
        >
          {text.chooseChatInWhatsApp}
        </Button>
      </div>
    </fieldset>
  );
}
