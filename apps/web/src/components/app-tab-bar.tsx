"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import AppDocumentLanguage from "@/components/app-document-language";
import AppTabIcon from "@/components/app-tab-icon";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const TABS = [
  { href: "/issues", textKey: "issues", icon: "lamp" },
  { href: "/units", textKey: "units", icon: "building" },
  { href: "/handymen", textKey: "handymen", icon: "toolbox" },
  { href: "/chat", textKey: "chat", icon: "speech-bubble" },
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
        className="app-tab-bar fixed inset-x-0 bottom-0 z-10 h-tab-bar border-t border-line bg-background pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto flex h-full max-w-md">
          {TABS.map((tab) => {
            const isActive = activeHref
              ? activeHref === tab.href
              : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs ${isActive ? "font-semibold" : "font-medium text-muted"}`}
              >
                <span
                  className={`flex h-9 w-14 items-center justify-center rounded-[13px] ${isActive ? "bg-accent" : ""}`}
                >
                  <AppTabIcon icon={tab.icon} isLit={isActive} />
                </span>
                {text[tab.textKey]}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
