import { Suspense } from "react";
import { redirect } from "next/navigation";

import userService from "@turnover/core/user/services/user.service";

import AppBrand from "@/components/app-brand";
import UserLanguageForm from "@/features/user/components/language/user-language-form";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function LanguagePage({ searchParams }: PageProps<"/language">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-7 px-5 pt-12 pb-7">
      <AppBrand />
      <Suspense fallback={<p className="text-muted">…</p>}>
        <Language searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Language({
  searchParams,
}: Readonly<{ searchParams: PageProps<"/language">["searchParams"] }>) {
  const { returnTo } = await searchParams;
  const returnPath = typeof returnTo === "string" ? returnTo : "/";
  const user = await userService.getCurrentUser();
  if (!user) {
    redirect(
      `/auth/login?returnTo=${encodeURIComponent(`/language?returnTo=${encodeURIComponent(returnPath)}`)}`,
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h1
          id="language-title"
          className="text-[30px] leading-9 font-bold tracking-tight"
        >
          {MANAGER_TEXT.RO.chooseLanguage}
        </h1>
        <p className="text-base leading-6 text-foreground-soft">
          <span lang="en">{MANAGER_TEXT.EN.chooseLanguage}.</span>{" "}
          {MANAGER_TEXT.RO.changeLanguageLater}
        </p>
      </div>
      <UserLanguageForm
        language={user.language}
        returnTo={returnPath}
        labelId="language-title"
      />
    </div>
  );
}
