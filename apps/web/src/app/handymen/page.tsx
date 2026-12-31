import { Suspense } from "react";

import handymanService from "@turnover/core/handyman/services/handyman.service";

import AppAccountMenu from "@/components/app-account-menu";
import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import Card from "@/components/card";
import PageHeader from "@/components/page-header";
import HandymanCreateForm from "@/features/handyman/components/handyman/handyman-create-form";
import HandymanList from "@/features/handyman/components/handyman/handyman-list";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function HandymenPage() {
  return (
    <Suspense fallback={<AppPageLoading />}>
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
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3.5 px-4 pt-4 pb-28">
        <PageHeader
          title={text.title}
          action={
            <div className="flex items-center gap-2">
              <a
                href="#add-handyman"
                aria-label={text.addTitle}
                className="flex size-11 items-center justify-center rounded-[14px] bg-accent text-white"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </a>
              <AppAccountMenu
                userName={user.name ?? user.email}
                language={user.language}
              />
            </div>
          }
        >
          <p className="text-sm text-muted">{text.intro}</p>
        </PageHeader>
        <HandymanList handymen={handymen} language={user.language} />
        <div id="add-handyman" className="scroll-mt-4">
          <Card title={text.addTitle}>
            <HandymanCreateForm language={user.language} />
          </Card>
        </div>
      </main>
    </>
  );
}
