import Link from "next/link";

import type { HandymanTrade } from "@turnover/core/handyman/constants/handyman.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import HandymanContactLinks from "@/features/handyman/components/handyman/handyman-contact-links";
import HandymanDrawing from "@/features/handyman/components/handyman/handyman-drawing";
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
  const { trades } = MANAGER_TEXT[language].issue;

  return (
    <ul className="flex flex-col gap-4">
      {handymen.map((handyman) => (
        <li key={handyman.id} className="flex items-center gap-2">
          <Link
            href={`/handymen/${handyman.id}`}
            className="flex min-w-0 flex-1 items-center gap-3"
          >
            <span className="flex size-16 shrink-0 items-center justify-center rounded-[18px] bg-surface">
              <HandymanDrawing trades={handyman.trades} className="size-11" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="line-clamp-2 text-[17px] leading-snug font-semibold break-words">
                {handyman.name}
              </span>
              <span className="text-[15px] leading-snug break-words">
                {handyman.trades.map((trade) => trades[trade]).join(", ")}
              </span>
              {handyman.notes && (
                <span className="line-clamp-3 text-sm break-words text-muted">
                  {handyman.notes}
                </span>
              )}
            </span>
          </Link>
          <HandymanContactLinks
            handyman={handyman}
            look="icon"
            language={language}
          />
        </li>
      ))}
    </ul>
  );
}
