"use client";

import { useSyncExternalStore } from "react";

import AppBrand from "@/components/app-brand";
import Button from "@/components/button";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function ErrorPage({ retry }: Readonly<{ retry: () => void }>) {
  const documentLanguage = useSyncExternalStore(
    () => () => {},
    () => document.documentElement.lang,
    () => "en",
  );
  const text = MANAGER_TEXT[documentLanguage === "ro" ? "RO" : "EN"].pageError;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-7 px-5 pt-12 pb-7">
      <AppBrand />
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] leading-[34px] font-bold tracking-tight">
          {text.title}
        </h1>
        <p className="text-[15px] leading-[22px] text-foreground-soft">
          {text.body}
        </p>
      </div>
      <Button type="button" onClick={() => retry()}>
        {text.retry}
      </Button>
    </main>
  );
}
