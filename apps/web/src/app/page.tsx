import { Suspense } from "react";
import { redirect } from "next/navigation";

import organizationService from "@turnover/core/organization/services/organization.service";
import userService from "@turnover/core/user/services/user.service";

import AppBrand from "@/components/app-brand";
import { BUTTON_CLASSES } from "@/components/button.constants";
import Card from "@/components/card";
import OrganizationCreateForm from "@/features/organization/components/organization/organization-create-form";
import UserSignInPage from "@/features/user/components/sign-in/user-sign-in-page";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";
import { getBrowserLanguage } from "@/server/browser-language.server";

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-accent" />}>
      <Account />
    </Suspense>
  );
}

async function Account() {
  const user = await userService.getCurrentUser();

  if (!user) return <UserSignInPage language={await getBrowserLanguage()} />;

  if (!user.language) redirect("/language");
  if (await organizationService.getMembershipForUser(user.id)) {
    redirect("/units");
  }

  const text = MANAGER_TEXT[user.language].home;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pt-8 pb-7">
      <AppBrand />
      <div className="flex flex-col gap-2 pt-3">
        <h1 className="text-headline text-balance">
          {text.createOrganizationTitle}
        </h1>
        <p className="text-base break-words text-muted">
          {text.signedInAs(user.name ?? user.email)}
        </p>
      </div>
      <Card>
        <p className="text-base text-muted">{text.createOrganizationIntro}</p>
        <OrganizationCreateForm language={user.language} />
      </Card>
      <a href="/auth/logout" className={BUTTON_CLASSES.secondary}>
        {text.logOut}
      </a>
    </main>
  );
}
