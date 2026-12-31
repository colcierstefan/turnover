"use client";

import { useTransition } from "react";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { chooseUserLanguage } from "@/features/user/actions/user.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const LANGUAGE_OPTIONS: ReadonlyArray<UserLanguage> = ["RO", "EN"];

export default function UserLanguageForm({
  language,
  returnTo,
  labelId,
}: Readonly<{
  language: UserLanguage | null;
  returnTo?: string;
  labelId: string;
}>) {
  const [isPending, startTransition] = useTransition();

  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-3">
      {LANGUAGE_OPTIONS.map((option) => {
        const isSelected = option === language;
        const { name, description } = MANAGER_TEXT[option].languageOption;
        return (
          <button
            key={option}
            type="button"
            lang={option.toLowerCase()}
            aria-pressed={isSelected}
            disabled={isPending}
            className={`flex min-h-[76px] items-center gap-3.5 rounded-[20px] px-[18px] py-3.5 text-left disabled:opacity-50 ${isSelected ? "bg-accent text-white" : "bg-surface"}`}
            onClick={() =>
              startTransition(() =>
                chooseUserLanguage({ language: option, returnTo }),
              )
            }
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-tint text-[15px] font-semibold text-foreground">
              {option}
            </span>
            <span className="flex flex-1 flex-col">
              <span className="text-lg leading-6 font-semibold">{name}</span>
              <span
                className={`text-sm ${isSelected ? "text-accent-muted" : "text-muted"}`}
              >
                {description}
              </span>
            </span>
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded-full ${isSelected ? "bg-lamp-light text-foreground" : "border-2 border-line-strong text-transparent"}`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12l5 5L20 7" />
              </svg>
            </span>
          </button>
        );
      })}
    </div>
  );
}
