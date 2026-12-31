import { Suspense } from "react";
import Link from "next/link";

import userService from "@turnover/core/user/services/user.service";

import AppBrand from "@/components/app-brand";
import AppTabBar from "@/components/app-tab-bar";
import { BUTTON_CLASSES } from "@/components/button.constants";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-7 px-5 pt-12 pb-28">
      <AppBrand />
      <Suspense>
        <NotFoundMessage />
      </Suspense>
    </main>
  );
}

async function NotFoundMessage() {
  const user = await userService.getCurrentUser();
  const language = user?.language ?? "EN";
  const text = MANAGER_TEXT[language].notFound;

  return (
    <>
      {user?.language && <AppTabBar language={user.language} />}
      <div className="flex flex-col gap-2">
        <h1 className="text-headline text-balance">{text.title}</h1>
        <p className="text-[17px] leading-relaxed text-muted">{text.body}</p>
      </div>
      <Link href="/issues" className={BUTTON_CLASSES.primary}>
        {text.action}
      </Link>
    </>
  );
}
