import { Suspense } from "react";

import aiUsageService from "@turnover/core/ai-usage/services/ai-usage.service";

import AppAccountMenu from "@/components/app-account-menu";
import AppPageLoading from "@/components/app-page-loading";
import AppTabBar from "@/components/app-tab-bar";
import Lamplight from "@/components/lamplight";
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
      <header className="relative z-20 bg-accent text-white">
        {/* iOS Safari colours its status bar from a fixed element at the top edge. */}
        <div className="fixed inset-x-0 top-0 h-2 bg-accent" />
        <div className="absolute inset-0 overflow-hidden">
          <div className="relative mx-auto h-full w-full max-w-md">
            <Lamplight className="-top-10 -right-20 size-80" />
            <svg
              viewBox="0 0 56 92"
              fill="none"
              aria-hidden="true"
              className="absolute top-0 right-12 h-23 w-14"
            >
              <path d="M28 0v64" stroke="#0a2a23" strokeWidth="2.5" />
              <path d="M0 92a28 28 0 0 1 56 0z" fill="#f0a35c" />
              <path
                d="M34 65a28 28 0 0 1 22 27H40a40 40 0 0 0-6-27z"
                fill="#d98640"
              />
            </svg>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md px-4 pt-8.5 pb-7">
          <h1 className="w-[260px] text-[38px] leading-[1.02] font-semibold tracking-[-0.04em]">
            {text.title}
          </h1>
          <p className="mt-3 text-[15px] text-accent-muted">{text.readOnly}</p>
          <div className="absolute top-4 right-4 text-foreground">
            <AppAccountMenu
              userName={user.name ?? user.email}
              language={user.language}
            />
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-5 pb-52">
        <IssueChatPanel reachedLimit={reachedLimit} language={user.language} />
      </main>
    </>
  );
}
