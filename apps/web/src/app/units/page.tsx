import { Suspense } from "react";

import unitService from "@turnover/core/unit/services/unit.service";

import AppAccountMenu from "@/components/app-account-menu";
import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import Card from "@/components/card";
import PageHeader from "@/components/page-header";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import UnitCreateForm from "@/features/unit/components/unit/unit-create-form";
import UnitList from "@/features/unit/components/unit/unit-list";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function UnitsPage() {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <Units />
    </Suspense>
  );
}

async function Units() {
  const { user, membership } = await getSignedInMembership("/units");
  const units = await unitService.listUnits(user.id);

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-4 pb-28">
        <PageHeader
          title={membership.organization.name}
          action={
            <AppAccountMenu
              userName={user.name ?? user.email}
              language={user.language}
            />
          }
        />
        <UnitList units={units} language={user.language} />
        <Card title={MANAGER_TEXT[user.language].units.addUnitTitle}>
          <UnitCreateForm language={user.language} />
        </Card>
      </main>
    </>
  );
}
