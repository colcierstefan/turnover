import Link from "next/link";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const MENU_ITEM_CLASS = "flex min-h-12 items-center px-4 text-base font-medium";

export default function AppAccountMenu({
  userName,
  language,
}: Readonly<{ userName: string; language: UserLanguage }>) {
  const text = MANAGER_TEXT[language].header;

  return (
    <details className="relative">
      <summary
        aria-label={text.account}
        className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full bg-accent-tint text-base font-semibold [&::-webkit-details-marker]:hidden"
      >
        {userName.charAt(0).toUpperCase()}
      </summary>
      <div className="absolute right-0 z-20 mt-2 flex w-52 flex-col overflow-hidden rounded-2xl border border-line bg-background py-1 shadow-lg">
        <Link href="/team" className={MENU_ITEM_CLASS}>
          {text.team}
        </Link>
        <Link href="/settings" className={MENU_ITEM_CLASS}>
          {text.settings}
        </Link>
        <a
          href="/auth/logout"
          className={`${MENU_ITEM_CLASS} border-t border-line`}
        >
          {text.logOut}
        </a>
      </div>
    </details>
  );
}
