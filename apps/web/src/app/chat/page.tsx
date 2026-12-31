import { Suspense } from "react";

import aiUsageService from "@turnover/core/ai-usage/services/ai-usage.service";

import AppAccountMenu from "@/components/app-account-menu";
import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import PageHeader from "@/components/page-header";
import IssueChatPanel from "@/features/issue/components/chat/issue-chat-panel";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function ChatPage() {
  return (
    <Suspense fallback={<AppPageLoading />}>
      <Chat />
    </Suspense>
  );
}

async function Chat() {
  const { user, membership } = await getSignedInMembership("/chat");
  const reachedLimit = await aiUsageService.getReachedLimit(
    membership.organizationId,
    "CHAT",
  );
  const text = MANAGER_TEXT[user.language].chat;

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 pt-4 pb-64">
        <PageHeader
          title={text.title}
          action={
            <div className="flex items-center gap-2">
              <span className="inline-flex h-[30px] items-center gap-1.5 rounded-full bg-surface-muted px-3 text-xs font-semibold text-foreground-soft">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
                </svg>
                {text.readOnly}
              </span>
              <AppAccountMenu
                userName={user.name ?? user.email}
                language={user.language}
              />
            </div>
          }
        />
        <IssueChatPanel reachedLimit={reachedLimit} language={user.language} />
      </main>
    </>
  );
}
