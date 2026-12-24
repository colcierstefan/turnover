import Link from "next/link";

import type { HandymanTrade } from "@turnover/core/handyman/constants/handyman.constants";
import { formatPhoneNumber } from "@turnover/core/handyman/utils/handyman-phone.utils";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import StatusChip from "@/components/status-chip";
import HandymanAvatar from "@/features/handyman/components/handyman/handyman-avatar";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function HandymanList({
  handymen,
  language,
}: Readonly<{
  handymen: ReadonlyArray<{
    id: string;
    name: string;
    phone: string;
    trades: ReadonlyArray<HandymanTrade>;
    notes: string | null;
  }>;
  language: UserLanguage;
}>) {
  const { handymen: text, issue: issueText } = MANAGER_TEXT[language];

  if (handymen.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line-strong p-4 text-center text-sm text-muted">
        {text.empty}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {handymen.map((handyman) => (
        <li key={handyman.id}>
          <Link
            href={`/handymen/${handyman.id}`}
            className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3.5"
          >
            <span className="flex items-center gap-3">
              <HandymanAvatar name={handyman.name} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-base leading-[22px] font-semibold">
                  {handyman.name}
                </span>
                <span className="text-[13px] leading-[18px] text-muted tabular-nums">
                  {formatPhoneNumber(handyman.phone)}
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
            </span>
            {handyman.trades.length > 0 && (
              <span className="flex flex-wrap gap-1.5">
                {handyman.trades.map((trade) => (
                  <StatusChip key={trade} tone="muted">
                    {issueText.trades[trade]}
                  </StatusChip>
                ))}
              </span>
            )}
            {handyman.notes && (
              <span className="text-[13px] leading-[18px] text-muted">
                {handyman.notes}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
