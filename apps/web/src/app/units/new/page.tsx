import { Suspense } from "react";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import PageHeader from "@/components/page-header";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import UnitCreateForm from "@/features/unit/components/unit/unit-create-form";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function NewUnitPage() {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <NewUnit />
    </Suspense>
  );
}

async function NewUnit() {
  const { user } = await getSignedInMembership("/units/new");
  const text = MANAGER_TEXT[user.language].units;

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pt-2 pb-28">
        <PageHeader
          title={text.addUnitTitle}
          back={{ href: "/units", label: text.title }}
        >
          <p className="text-muted">{text.addUnitHint}</p>
        </PageHeader>
        <UnitCreateForm language={user.language} />
      </main>
    </>
  );
}
