import { Suspense } from "react";
import Link from "next/link";

import applianceService from "@turnover/core/appliance/services/appliance.service";
import { VISIT_TIME_ZONE } from "@turnover/core/issue/constants/issue.constants";
import issueService from "@turnover/core/issue/services/issue.service";
import unitService from "@turnover/core/unit/services/unit.service";
import { listUnitsByUrgency } from "@turnover/core/unit/utils/unit-status.utils";
import { toZonedIsoDate } from "@turnover/core/utils/date.utils";

import AppAccountMenu from "@/components/app-account-menu";
import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import PageHeader from "@/components/page-header";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import UnitEmptyState from "@/features/unit/components/unit/unit-empty-state";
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
  const { user } = await getSignedInMembership("/units");
  const [units, appliances, openIssues] = await Promise.all([
    unitService.listUnits(user.id),
    applianceService.listOrganizationAppliances(user.id, {
      isRetiredIncluded: false,
    }),
    issueService.listOpenIssuesForUser(user.id),
  ]);
  const text = MANAGER_TEXT[user.language].units;

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 pt-4 pb-28">
        <PageHeader
          title={text.title}
          action={
            <div className="flex shrink-0 items-center gap-2.5">
              <Link
                href="/units/new"
                aria-label={text.addUnitTitle}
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
        {units.length === 0 ? (
          <UnitEmptyState language={user.language} />
        ) : (
          <UnitList
            units={listUnitsByUrgency(
              units,
              openIssues,
              toZonedIsoDate(new Date(), VISIT_TIME_ZONE),
            )}
            appliances={appliances.map(({ id, unitId, category }) => ({
              id,
              unitId,
              category,
              hasProblem: openIssues.some((issue) => issue.applianceId === id),
            }))}
            language={user.language}
          />
        )}
      </main>
    </>
  );
}
