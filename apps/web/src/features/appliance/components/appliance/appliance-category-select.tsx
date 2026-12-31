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
        <span className="text-[15px] font-semibold">{text.categoryLabel}</span>
        {aside}
      </span>
      <select
        name={name}
        defaultValue={defaultValue}
        required
        className={`h-13 min-w-0 rounded-2xl border-r-12 border-transparent bg-field pl-3 text-base ${isHighlighted ? "ring-2 ring-attention" : ""}`}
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
