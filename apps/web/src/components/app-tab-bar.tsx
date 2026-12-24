"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import AppDocumentLanguage from "@/components/app-document-language";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const TABS = [
  {
    href: "/issues",
    textKey: "issues",
    iconPath: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v4M12 16h.01",
  },
  {
    href: "/units",
    textKey: "units",
    iconPath:
      "M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4",
  },
  {
    href: "/handymen",
    textKey: "handymen",
    iconPath:
      "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",
  },
  {
    href: "/chat",
    textKey: "chat",
    iconPath: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  },
] as const;

export default function AppTabBar({
  language,
  activeHref,
}: Readonly<{ language: UserLanguage; activeHref?: string }>) {
  const pathname = usePathname();
  const text = MANAGER_TEXT[language].header;

  return (
    <>
      <AppDocumentLanguage language={language} />
      <nav
        aria-label={text.mainNavigation}
        className="app-tab-bar fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto flex h-[68px] max-w-md">
          {TABS.map((tab) => {
            const isActive = activeHref
              ? activeHref === tab.href
              : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${isActive ? "text-accent" : "text-muted"}`}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={tab.iconPath} />
                </svg>
                {text[tab.textKey]}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
