import { Suspense } from "react";
import Link from "next/link";

import handymanService from "@turnover/core/handyman/services/handyman.service";
import issueService from "@turnover/core/issue/services/issue.service";

import AppAccountMenu from "@/components/app-account-menu";
import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import PageHeader from "@/components/page-header";
import HandymanEmptyState from "@/features/handyman/components/handyman/handyman-empty-state";
import HandymanList from "@/features/handyman/components/handyman/handyman-list";
import HandymanNextVisit from "@/features/handyman/components/handyman/handyman-next-visit";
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
  const [handymen, nextVisit] = await Promise.all([
    handymanService.listHandymen(user.id, null),
    issueService.getNextVisit(user.id),
  ]);
  const visitingHandyman = handymen.find(
    (handyman) => handyman.id === nextVisit?.handymanId,
  );
  const text = MANAGER_TEXT[user.language].handymen;

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pt-4 pb-28">
        <PageHeader
          title={text.title}
          action={
            <div className="flex shrink-0 items-center gap-2.5">
              <Link
                href="/handymen/new"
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
              </Link>
              <AppAccountMenu
                userName={user.name ?? user.email}
                language={user.language}
              />
            </div>
          }
        />
        {nextVisit && visitingHandyman && (
          <HandymanNextVisit
            visit={nextVisit}
            handyman={visitingHandyman}
            language={user.language}
          />
        )}
        {handymen.length === 0 ? (
          <HandymanEmptyState language={user.language} />
        ) : (
          <HandymanList handymen={handymen} language={user.language} />
        )}
      </main>
    </>
  );
}
