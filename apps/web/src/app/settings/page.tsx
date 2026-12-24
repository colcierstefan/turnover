import { Suspense } from "react";

import env from "@turnover/core/config/env.config";

import AppAccountMenu from "@/components/app-account-menu";
import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import PageHeader from "@/components/page-header";
import NotificationDeviceSwitch from "@/features/notification/components/settings/notification-device-switch";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import UserLanguageForm from "@/features/user/components/language/user-language-form";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function SettingsPage() {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  const { user } = await getSignedInMembership("/settings");
  const text = MANAGER_TEXT[user.language];

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-4 pb-28">
        <PageHeader
          title={text.settings.title}
          action={
            <AppAccountMenu
              userName={user.name ?? user.email}
              language={user.language}
            />
          }
        />
        <section className="flex flex-col gap-3">
          <h2
            id="settings-language-title"
            className="text-xs font-semibold tracking-wider text-muted uppercase"
          >
            {text.settings.language}
          </h2>
          <UserLanguageForm
            language={user.language}
            labelId="settings-language-title"
          />
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="text-xs font-semibold tracking-wider text-muted uppercase">
            {text.settings.notifications}
          </h2>
          <NotificationDeviceSwitch
            language={user.language}
            vapidPublicKey={env.webPush.publicKey}
          />
        </section>
      </main>
    </>
  );
}
