import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import AppDocumentLanguage from "@/components/app-document-language";
import { BUTTON_CLASSES } from "@/components/button.constants";
import UserSignInBuilding from "@/features/user/components/sign-in/user-sign-in-building";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function UserSignInPage({
  language,
}: Readonly<{ language: UserLanguage }>) {
  const text = MANAGER_TEXT[language].home;

  return (
    <main className="flex h-dvh min-h-[600px] flex-col bg-accent lg:grid lg:grid-cols-2 lg:grid-rows-[1fr_auto_1fr]">
      <AppDocumentLanguage language={language} />
      {/* iOS Safari colours its status bar from a fixed element at the top edge. */}
      <div className="fixed inset-x-0 top-0 h-2 bg-accent" />
      <div className="flex flex-1 shrink-0 flex-col px-4 pt-5 pb-4 text-white lg:row-start-2 lg:mx-auto lg:w-full lg:max-w-lg lg:px-8 lg:pb-8">
        <p className="text-lg font-bold tracking-[-0.02em]">Turnover</p>
        <h1 className="mt-5 text-[46px] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
          {text.headline}
        </h1>
        <p className="mt-3.5 text-[17px] leading-[1.4] text-pretty text-accent-muted">
          {text.tagline}
        </p>
      </div>
      <UserSignInBuilding label={text.buildingLabel} />
      <div className="flex shrink-0 flex-col gap-2.5 bg-background px-4 pt-4 pb-6 lg:row-start-3 lg:mx-auto lg:w-full lg:max-w-lg lg:self-start lg:bg-transparent lg:px-8 lg:pt-0">
        <a
          href="/auth/login"
          className={`${BUTTON_CLASSES.primary} lg:bg-lamp-light lg:text-foreground`}
        >
          {text.logIn}
        </a>
        <a
          href="/auth/login?screen_hint=signup"
          className={BUTTON_CLASSES.secondary}
        >
          {text.signUp}
        </a>
      </div>
    </main>
  );
}
