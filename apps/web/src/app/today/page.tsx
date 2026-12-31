import { Suspense } from "react";
import Link from "next/link";

import aiUsageService from "@turnover/core/ai-usage/services/ai-usage.service";
import { VISIT_TIME_ZONE } from "@turnover/core/issue/constants/issue.constants";
import issueService from "@turnover/core/issue/services/issue.service";
import unitService from "@turnover/core/unit/services/unit.service";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import AppAccountMenu from "@/components/app-account-menu";
import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import IssueArrangedList from "@/features/issue/components/today/issue-arranged-list";
import IssueQuietKitchen from "@/features/issue/components/today/issue-quiet-kitchen";
import IssueTodayCard from "@/features/issue/components/today/issue-today-card";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import UnitEmptyState from "@/features/unit/components/unit/unit-empty-state";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function TodayPage() {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <Today />
    </Suspense>
  );
}

async function Today() {
  const { user, membership } = await getSignedInMembership("/today");
  const [
    { emergencies, needsManager, arranged },
    units,
    reachedDiagnosisLimit,
  ] = await Promise.all([
    issueService.listIssuesForToday(user.id),
    unitService.listUnits(user.id),
    aiUsageService.getReachedLimit(membership.organizationId, "DIAGNOSIS"),
  ]);
  const {
    locale,
    today: text,
    issues: issuesText,
  } = MANAGER_TEXT[user.language];
  const waiting = [...emergencies, ...needsManager];
  const topBar = (
    <div className="flex items-center justify-between gap-3">
      <p className="text-[15px] font-medium first-letter:uppercase">
        {new Intl.DateTimeFormat(locale, {
          weekday: "long",
          day: "numeric",
          month: "long",
          timeZone: VISIT_TIME_ZONE,
        }).format(new Date())}
      </p>
      <div className="text-foreground">
        <AppAccountMenu
          userName={user.name ?? user.email}
          language={user.language}
        />
      </div>
    </div>
  );

  if (units.length > 0 && waiting.length + arranged.length === 0) {
    return (
      <>
        <AppTabBar language={user.language} />
        <main className="relative flex flex-1 flex-col overflow-hidden bg-accent pb-tab-bar text-white">
          {/* iOS Safari colours its status bar from a fixed element at the top edge. */}
          <div className="fixed inset-x-0 top-0 h-2 bg-accent" />
          <div className="relative z-10 mx-auto w-full max-w-md px-4 pt-4">
            <div className="text-accent-muted">{topBar}</div>
            <h1 className="mt-3.5 text-[46px] leading-[1.02] font-semibold tracking-[-0.04em] text-balance break-words">
              {text.allQuiet(units.length)}
            </h1>
            <Suspense>
              <LastFixedIssue userId={user.id} language={user.language} />
            </Suspense>
            <Link
              href="/issues"
              className="mt-2 inline-flex min-h-11 items-center text-[15px] font-semibold text-lamp-light"
            >
              {issuesText.title}
            </Link>
          </div>
          <div className="relative mt-auto">
            <div className="absolute inset-x-0 bottom-0 h-6 bg-wood" />
            <div className="relative mx-auto w-full max-w-md">
              <IssueQuietKitchen />
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3 px-4 pt-4 pb-28">
        <div className="relative z-10 text-muted">{topBar}</div>
        {units.length === 0 ? (
          <UnitEmptyState language={user.language} />
        ) : (
          <>
            <h1 className="mb-1.5 text-[38px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance break-words">
              {waiting.length > 0
                ? text.needsManager(waiting.length)
                : text.nothingNeedsManager}
            </h1>
            {waiting.map((issue, index) => (
              <IssueTodayCard
                key={issue.id}
                issue={issue}
                toneName={
                  issue.emergencyType
                    ? "emergency"
                    : index === 0
                      ? "lit"
                      : "waiting"
                }
                reachedDiagnosisLimit={reachedDiagnosisLimit}
                language={user.language}
              />
            ))}
            {arranged.length > 0 && (
              <section className="mt-2 flex flex-col">
                <h2 className="text-base font-semibold">
                  {text.arrangedTitle}
                </h2>
                <IssueArrangedList issues={arranged} language={user.language} />
              </section>
            )}
            <Link
              href="/issues"
              className="flex min-h-11 items-center justify-center text-[15px] font-semibold text-accent"
            >
              {issuesText.title}
            </Link>
          </>
        )}
      </main>
    </>
  );
}

async function LastFixedIssue({
  userId,
  language,
}: Readonly<{ userId: string; language: UserLanguage }>) {
  const issue = await issueService.getLastFixedIssue(userId);
  if (!issue) return null;

  const { appliance: applianceText, today: text } = MANAGER_TEXT[language];
  const category = issue.appliance?.category;

  return (
    <p className="mt-3 line-clamp-3 text-[17px] leading-snug break-words text-accent-muted">
      {category && category !== "OTHER"
        ? text.lastFixedAppliance(
            applianceText.categories[category],
            issue.unit.name,
          )
        : text.lastFixed(issue.unit.name)}
    </p>
  );
}
