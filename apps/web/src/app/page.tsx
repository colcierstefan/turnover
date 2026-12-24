import { Suspense } from "react";
import { redirect } from "next/navigation";

import organizationService from "@turnover/core/organization/services/organization.service";
import userService from "@turnover/core/user/services/user.service";

import AppBrand from "@/components/app-brand";
import AppDocumentLanguage from "@/components/app-document-language";
import Card from "@/components/card";
import OrganizationCreateForm from "@/features/organization/components/organization/organization-create-form";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";
import { getBrowserLanguage } from "@/server/browser-language.server";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-7 px-5 pt-12 pb-7">
      <AppBrand />
      <Suspense fallback={<p className="text-muted">…</p>}>
        <Account />
      </Suspense>
    </main>
  );
}

async function Account() {
  const user = await userService.getCurrentUser();

  if (!user) {
    const language = await getBrowserLanguage();
    const text = MANAGER_TEXT[language].home;
    return (
      <div className="flex flex-col gap-5">
        <AppDocumentLanguage language={language} />
        <p className="text-[17px] leading-[26px] text-foreground-soft">
          {text.tagline}
        </p>
        <a
          href="/auth/login"
          className="flex min-h-14 items-center justify-center rounded-2xl bg-accent px-5 text-[17px] font-semibold text-white"
        >
          {text.logIn}
        </a>
        <a
          href="/auth/login?screen_hint=signup"
          className="flex min-h-14 items-center justify-center rounded-2xl border-[1.5px] border-line-strong bg-surface px-5 text-[17px] font-semibold"
        >
          {text.signUp}
        </a>
      </div>
    );
  }

  if (!user.language) redirect("/language");
  if (await organizationService.getMembershipForUser(user.id)) {
    redirect("/units");
  }

  const text = MANAGER_TEXT[user.language].home;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] leading-[34px] font-bold tracking-tight">
          {text.createOrganizationTitle}
        </h1>
        <p className="text-sm text-muted">
          {text.signedInAs(user.name ?? user.email)}
        </p>
      </div>
      <Card>
        <p className="text-[15px] leading-[22px] text-foreground-soft">
          {text.createOrganizationIntro}
        </p>
        <OrganizationCreateForm language={user.language} />
      </Card>
      <a
        href="/auth/logout"
        className="flex min-h-12 items-center justify-center rounded-xl border-[1.5px] border-line-strong bg-surface px-5 text-[15px] font-semibold"
      >
        {text.logOut}
      </a>
    </div>
  );
}
