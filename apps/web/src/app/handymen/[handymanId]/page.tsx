import { Suspense } from "react";

import handymanService from "@turnover/core/handyman/services/handyman.service";
import { formatPhoneNumber } from "@turnover/core/handyman/utils/handyman-phone.utils";

import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import PageSceneHeader from "@/components/page-scene-header";
import HandymanContactLinks from "@/features/handyman/components/handyman/handyman-contact-links";
import HandymanDeleteButton from "@/features/handyman/components/handyman/handyman-delete-button";
import HandymanDrawing from "@/features/handyman/components/handyman/handyman-drawing";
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
  const { handymen: text, issue: issueText } = MANAGER_TEXT[user.language];

  return (
    <>
      <AppTabBar language={user.language} />
      <PageSceneHeader back={{ href: "/handymen", label: text.title }}>
        <div className="flex flex-col gap-5 pt-3 pb-5">
          <div className="flex justify-between gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-2 text-[17px] leading-snug text-accent-muted">
              <h1 className="text-headline break-words text-white">
                {handyman.name}
              </h1>
              <p className="break-words">
                {handyman.trades
                  .map((trade) => issueText.trades[trade])
                  .join(", ")}
              </p>
              <p className="font-medium text-lamp-light tabular-nums">
                {formatPhoneNumber(handyman.phone)}
              </p>
            </div>
            <HandymanDrawing
              trades={handyman.trades}
              className="h-32 w-30 shrink-0"
            />
          </div>
          {handyman.notes && (
            <p className="text-base break-words whitespace-pre-wrap">
              {handyman.notes}
            </p>
          )}
          <HandymanContactLinks
            handyman={handyman}
            look="labelled"
            language={user.language}
          />
        </div>
      </PageSceneHeader>
      <main className="relative flex-1 bg-background">
        <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 pt-6 pb-28">
          <h2 className="text-title">{text.detailsTitle}</h2>
          <HandymanEditForm handyman={handyman} language={user.language} />
          <HandymanDeleteButton handyman={handyman} language={user.language} />
        </div>
      </main>
    </>
  );
}
