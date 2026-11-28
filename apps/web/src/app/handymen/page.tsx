import { Suspense } from "react";

import handymanService from "@turnover/core/handyman/services/handyman.service";

import AppAccountMenu from "@/components/app-account-menu";
import AppTabBar from "@/components/app-tab-bar";
import Card from "@/components/card";
import PageHeader from "@/components/page-header";
import HandymanCreateForm from "@/features/handyman/components/handyman/handyman-create-form";
import HandymanList from "@/features/handyman/components/handyman/handyman-list";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function HandymenPage() {
  return (
    <Suspense fallback={<p className="p-6">…</p>}>
      <Handymen />
    </Suspense>
  );
}

async function Handymen() {
  const { user } = await getSignedInMembership("/handymen");
  const handymen = await handymanService.listHandymen(user.id, null);
  const text = MANAGER_TEXT[user.language].handymen;

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-4 pb-28">
        <PageHeader
          title={text.title}
          action={
            <AppAccountMenu
              userName={user.name ?? user.email}
              language={user.language}
            />
          }
        >
          <p className="text-sm text-muted">{text.intro}</p>
        </PageHeader>
        <HandymanList handymen={handymen} language={user.language} />
        <Card title={text.addTitle}>
          <HandymanCreateForm language={user.language} />
        </Card>
      </main>
    </>
  );
}
