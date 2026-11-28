import type { ReactNode } from "react";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function ApplianceCategorySelect({
  name,
  defaultValue,
  isHighlighted,
  aside,
  language,
}: Readonly<{
  name: string;
  defaultValue: string;
  isHighlighted: boolean;
  aside?: ReactNode;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language].appliance;

  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-foreground-soft">
          {text.categoryLabel}
        </span>
        {aside}
      </span>
      <select
        name={name}
        defaultValue={defaultValue}
        required
        className={`h-12 min-w-0 rounded-xl border-[1.5px] bg-surface px-3 text-base text-foreground focus:border-accent focus:outline-none ${isHighlighted ? "border-attention" : "border-line-strong"}`}
      >
        <option value="" disabled>
          {text.chooseCategory}
        </option>
        {Object.entries(text.categories).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
