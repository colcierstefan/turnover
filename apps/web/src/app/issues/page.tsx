import { Suspense } from "react";
import Link from "next/link";

import { ISSUE_SUMMARY_MIN_OPEN_ISSUES } from "@turnover/core/issue/constants/issue.constants";
import issueService from "@turnover/core/issue/services/issue.service";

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
  const { tab } = await searchParams;
  const isClosedTab = tab === "closed";
  const { user } = await getSignedInMembership(
    isClosedTab ? "/issues?tab=closed" : "/issues",
  );
  const text = MANAGER_TEXT[user.language].issues;
  const tabClass = (isActive: boolean) =>
    `flex h-11 flex-1 items-center justify-center rounded-[9px] text-sm ${isActive ? "border border-line bg-surface font-semibold text-foreground" : "font-medium text-muted"}`;

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3.5 px-4 pt-4 pb-28">
        <PageHeader
          title={text.title}
          action={
            <AppAccountMenu
              userName={user.name ?? user.email}
              language={user.language}
            />
          }
        />
        <nav className="flex gap-1 rounded-xl bg-surface-muted p-1">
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
            showUnit
            isOpenedFromIssues
            language={user.language}
          />
        ) : (
          <IssueOpenTab user={user} />
        )}
      </main>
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
