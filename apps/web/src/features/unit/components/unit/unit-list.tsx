import Link from "next/link";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function UnitList({
  units,
  language,
}: Readonly<{
  units: ReadonlyArray<{ id: string; name: string; address: string }>;
  language: UserLanguage;
}>) {
  if (units.length === 0) {
    return (
      <p className="text-sm text-muted">{MANAGER_TEXT[language].units.empty}</p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {units.map((unit) => (
        <li key={unit.id}>
          <Link
            href={`/units/${unit.id}`}
            className="flex items-center gap-3.5 rounded-2xl border border-line bg-surface p-3.5"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-tint text-accent-strong">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4" />
              </svg>
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-base leading-[22px] font-semibold">
                {unit.name}
              </span>
              <span className="text-[13px] break-words text-muted">
                {unit.address}
              </span>
            </span>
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
              className="shrink-0 text-muted"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </Link>
        </li>
      ))}
    </ul>
  );
}
