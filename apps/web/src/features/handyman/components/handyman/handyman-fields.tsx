import type { HandymanTrade } from "@turnover/core/handyman/constants/handyman.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Input from "@/components/input";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function HandymanFields({
  handyman,
  language,
}: Readonly<{
  handyman?: Readonly<{
    name: string;
    phone: string;
    trades: ReadonlyArray<HandymanTrade>;
    notes: string | null;
  }>;
  language: UserLanguage;
}>) {
  const { handymen: text, issue: issueText } = MANAGER_TEXT[language];

  return (
    <>
      <Input
        label={text.nameLabel}
        name="name"
        defaultValue={handyman?.name}
        required
        maxLength={100}
      />
      <Input
        label={text.phoneLabel}
        name="phone"
        type="tel"
        defaultValue={handyman?.phone}
        placeholder={text.phonePlaceholder}
        required
      />
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-[13px] font-semibold text-foreground-soft">
          {text.tradesLabel}
        </legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(issueText.trades).map(([trade, label]) => (
            <label
              key={trade}
              className="flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-line-strong bg-surface px-3.5 text-sm font-semibold text-foreground-soft has-checked:border-accent has-checked:bg-accent-tint has-checked:text-accent-strong has-focus-visible:outline-2 has-focus-visible:outline-accent"
            >
              <input
                type="checkbox"
                name="trades"
                value={trade}
                defaultChecked={handyman?.trades.includes(
                  trade as HandymanTrade,
                )}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-foreground-soft">
          {text.notesLabel}
        </span>
        <textarea
          name="notes"
          maxLength={1000}
          rows={2}
          defaultValue={handyman?.notes ?? ""}
          className="rounded-xl border-[1.5px] border-line-strong bg-surface px-3.5 py-3 text-base text-foreground focus:border-accent focus:outline-none"
        />
      </label>
    </>
  );
}
