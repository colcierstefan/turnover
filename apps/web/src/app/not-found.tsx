import { Suspense } from "react";
import Link from "next/link";

import userService from "@turnover/core/user/services/user.service";

import AppBrand from "@/components/app-brand";
import AppTabBar from "@/components/app-tab-bar";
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
        <h1 className="text-[28px] leading-[34px] font-bold tracking-tight">
          {text.title}
        </h1>
        <p className="text-[15px] leading-[22px] text-foreground-soft">
          {text.body}
        </p>
      </div>
      <Link
        href="/issues"
        className="flex min-h-14 items-center justify-center rounded-2xl bg-accent px-5 text-[17px] font-semibold text-white"
      >
        {text.action}
      </Link>
    </>
  );
}
