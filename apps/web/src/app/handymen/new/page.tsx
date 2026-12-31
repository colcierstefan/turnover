import { Suspense } from "react";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import PageHeader from "@/components/page-header";
import HandymanCreateForm from "@/features/handyman/components/handyman/handyman-create-form";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function NewHandymanPage() {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <NewHandyman />
    </Suspense>
  );
}

async function NewHandyman() {
  const { user } = await getSignedInMembership("/handymen/new");
  const text = MANAGER_TEXT[user.language].handymen;

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pt-2 pb-28">
        <PageHeader
          title={text.addTitle}
          back={{ href: "/handymen", label: text.title }}
        />
        <HandymanCreateForm language={user.language} />
      </main>
    </>
  );
}
