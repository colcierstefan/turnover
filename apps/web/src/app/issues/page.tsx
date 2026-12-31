import { Suspense } from "react";
import Link from "next/link";

import { ISSUE_SUMMARY_MIN_OPEN_ISSUES } from "@turnover/core/issue/constants/issue.constants";
import issueService from "@turnover/core/issue/services/issue.service";
import unitService from "@turnover/core/unit/services/unit.service";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import AppAccountMenu from "@/components/app-account-menu";
import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import Card from "@/components/card";
import PageHeader from "@/components/page-header";
import IssueOpenList from "@/features/issue/components/issue/issue-open-list";
import IssueRepairList from "@/features/issue/components/repair/issue-repair-list";
import IssueSummaryCard from "@/features/issue/components/summary/issue-summary-card";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";
import { orNotFound } from "@/server/not-found.server";

export default function IssuesPage({ searchParams }: PageProps<"/issues">) {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <Issues searchParams={searchParams} />
    </Suspense>
  );
}

async function Issues({
  searchParams,
}: Readonly<{ searchParams: PageProps<"/issues">["searchParams"] }>) {
  const { tab, unit: unitId } = await searchParams;
  const isClosedTab = tab === "closed";
  const { user } = await getSignedInMembership(
    isClosedTab
      ? "/issues?tab=closed"
      : typeof unitId === "string"
        ? `/issues?unit=${unitId}`
        : "/issues",
  );
  const { issues: text, header: headerText } = MANAGER_TEXT[user.language];
  const tabClass = (isActive: boolean) =>
    `flex h-11 flex-1 items-center justify-center rounded-xl text-[15px] ${isActive ? "bg-background font-semibold shadow-sm" : "font-medium text-muted"}`;

  return (
    <>
      <AppTabBar language={user.language} activeHref="/today" />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3.5 px-4 pt-2 pb-28">
        <PageHeader
          title={text.title}
          back={{ href: "/today", label: headerText.today }}
          action={
            <AppAccountMenu
              userName={user.name ?? user.email}
              language={user.language}
            />
          }
        />
        <nav className="flex gap-1 rounded-2xl bg-surface p-1">
          <Link
            href="/issues"
            aria-current={isClosedTab ? undefined : "page"}
            className={tabClass(!isClosedTab)}
          >
            {text.openTab}
          </Link>
          <Link
            href="/issues?tab=closed"
            aria-current={isClosedTab ? "page" : undefined}
            className={tabClass(isClosedTab)}
          >
            {text.closedTab}
          </Link>
        </nav>
        {isClosedTab ? (
          <IssueRepairList
            repairs={await issueService.listClosedIssuesForUser(user.id)}
            language={user.language}
          />
        ) : typeof unitId === "string" ? (
          <IssueUnitOpenList
            userId={user.id}
            unitId={unitId}
            language={user.language}
          />
        ) : (
          <IssueOpenTab user={user} />
        )}
      </main>
    </>
  );
}

async function IssueUnitOpenList({
  userId,
  unitId,
  language,
}: Readonly<{ userId: string; unitId: string; language: UserLanguage }>) {
  const [unit, issues] = await orNotFound(
    Promise.all([
      unitService.getUnit(userId, unitId),
      issueService.listOpenIssues(userId, unitId),
    ]),
  );
  const text = MANAGER_TEXT[language].issues;
  return (
    <>
      <div className="flex flex-col gap-1">
        <p className="text-[15px] font-semibold">
          {text.unitFilter(unit.name)}
        </p>
        <Link
          href="/issues"
          className="flex min-h-11 items-center text-sm font-semibold text-accent"
        >
          {text.showAllUnits}
        </Link>
      </div>
      <IssueOpenList issues={issues} isOpenedFromIssues language={language} />
    </>
  );
}

async function IssueOpenTab({
  user,
}: Readonly<{ user: Parameters<typeof issueService.getIssueSummary>[0] }>) {
  const issues = await issueService.listOpenIssuesForUser(user.id);
  const text = MANAGER_TEXT[user.language].issues;
  return (
    <>
      {issues.length >= ISSUE_SUMMARY_MIN_OPEN_ISSUES && (
        <Suspense
          fallback={
            <Card title={text.summaryTitle} tone="accent">
              <p className="text-sm text-muted">{text.summaryLoading}</p>
            </Card>
          }
        >
          <IssueSummaryCard
            summary={issueService.getIssueSummary(user)}
            language={user.language}
          />
        </Suspense>
      )}
      <IssueOpenList
        issues={issues}
        isOpenedFromIssues
        language={user.language}
      />
    </>
  );
}
