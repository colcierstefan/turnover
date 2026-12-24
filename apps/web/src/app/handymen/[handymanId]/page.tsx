import { Suspense } from "react";

import handymanService from "@turnover/core/handyman/services/handyman.service";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import Card from "@/components/card";
import PageHeader from "@/components/page-header";
import HandymanDeleteButton from "@/features/handyman/components/handyman/handyman-delete-button";
import HandymanEditForm from "@/features/handyman/components/handyman/handyman-edit-form";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";
import { orNotFound } from "@/server/not-found.server";

export default function HandymanPage({
  params,
}: PageProps<"/handymen/[handymanId]">) {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <Handyman params={params} />
    </Suspense>
  );
}

async function Handyman({
  params,
}: Readonly<{ params: PageProps<"/handymen/[handymanId]">["params"] }>) {
  const { handymanId } = await params;
  const { user } = await getSignedInMembership(`/handymen/${handymanId}`);
  const handyman = await orNotFound(
    handymanService.getHandyman(user.id, handymanId),
  );
  const text = MANAGER_TEXT[user.language].handymen;

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-4 pb-28">
        <PageHeader
          title={handyman.name}
          back={{ href: "/handymen", label: text.allHandymen }}
        />
        <Card title={text.detailsTitle}>
          <HandymanEditForm handyman={handyman} language={user.language} />
        </Card>
        <HandymanDeleteButton handyman={handyman} language={user.language} />
      </main>
    </>
  );
}
