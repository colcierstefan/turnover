import { Suspense } from "react";

import AppAccountMenu from "@/components/app-account-menu";
import AppTabBar from "@/components/app-tab-bar";
import PageHeader from "@/components/page-header";
import IssueChatPanel from "@/features/issue/components/chat/issue-chat-panel";
import { getSignedInMembership } from "@/features/organization/server/organization-membership.server";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function ChatPage() {
  return (
    <Suspense fallback={<p className="p-6">…</p>}>
      <Chat />
    </Suspense>
  );
}

async function Chat() {
  const { user } = await getSignedInMembership("/chat");
  const text = MANAGER_TEXT[user.language].chat;

  return (
    <>
      <AppTabBar language={user.language} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-4 pb-28">
        <PageHeader
          title={text.title}
          action={
            <AppAccountMenu
              userName={user.name ?? user.email}
              language={user.language}
            />
          }
        >
          <p className="text-sm text-muted">{text.intro}</p>
        </PageHeader>
        <IssueChatPanel language={user.language} />
      </main>
    </>
  );
}
