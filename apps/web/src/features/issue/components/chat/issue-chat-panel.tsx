"use client";

import { useLayoutEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

import type { ReachedAiLimit } from "@turnover/core/ai-usage/types/ai-usage.types";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import AiLimitNote from "@/components/ai-limit-note";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const transport = new DefaultChatTransport({ api: "/chat/messages" });

export default function IssueChatPanel({
  reachedLimit,
  language,
}: Readonly<{ reachedLimit: ReachedAiLimit | null; language: UserLanguage }>) {
  const text = MANAGER_TEXT[language].chat;
  const [question, setQuestion] = useState("");
  const router = useRouter();
  const [isCheckingLimit, startCheckingLimit] = useTransition();
  const { messages, sendMessage, setMessages, clearError, status, error } =
    useChat({
      transport,
      onFinish: ({ isAbort }) => {
        if (!isAbort) startCheckingLimit(() => router.refresh());
      },
    });
  // Next.js keeps a left page alive but hidden; the chat must start empty when the manager comes back.
  useLayoutEffect(
    () => () => {
      setMessages([]);
      clearError();
      setQuestion("");
    },
    [setMessages, clearError],
  );
  const isBusy = status === "submitted" || status === "streaming";

  const ask = (value: string) => {
    if (!value.trim() || isBusy) return;
    sendMessage({ text: value.trim() });
    setQuestion("");
  };

  return (
    <div className="flex flex-col gap-3.5">
      {messages.length === 0 && !reachedLimit && (
        <p className="text-sm text-muted">{text.intro}</p>
      )}
      <ol className="flex flex-col gap-3.5">
        {messages.map((message) => (
          <li
            key={message.id}
            className={`max-w-[85%] px-3.5 py-3 text-[15px] leading-[22px] ${message.role === "user" ? "self-end rounded-[18px] rounded-br-[4px] bg-accent text-white" : "self-start rounded-[18px] rounded-bl-[4px] border border-line bg-surface"}`}
          >
            <span className="sr-only">
              {message.role === "user" ? text.you : text.assistant}:{" "}
            </span>
            <p className="whitespace-pre-wrap">
              {message.parts
                .map((part) => (part.type === "text" ? part.text : ""))
                .join("")}
            </p>
          </li>
        ))}
      </ol>
      {status === "submitted" && (
        <p className="self-start rounded-[18px] rounded-bl-[4px] border border-line bg-surface px-3.5 py-3 text-[15px] leading-[22px] text-muted">
          {text.thinking}
        </p>
      )}
      {error && !reachedLimit && !isCheckingLimit && (
        <p className="text-sm text-emergency-text">{text.failed}</p>
      )}
      <div className="fixed inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom))] z-10 bg-background">
        <div className="mx-auto flex max-w-md flex-col gap-2.5 px-4 pt-2.5 pb-3">
          {reachedLimit ? (
            <AiLimitNote
              topic="chat"
              reachedLimit={reachedLimit}
              language={language}
            />
          ) : (
            <>
              {messages.length === 0 && (
                <ul className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4">
                  {text.examples.map((example) => (
                    <li key={example} className="shrink-0">
                      <button
                        type="button"
                        className="flex h-11 items-center rounded-full border-[1.5px] border-line-strong bg-surface px-3.5 text-[13px] font-semibold whitespace-nowrap text-foreground-soft"
                        onClick={() => ask(example)}
                      >
                        {example}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <form
                className="flex items-center gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  ask(question);
                }}
              >
                <label htmlFor="chat-question" className="sr-only">
                  {text.messageLabel}
                </label>
                <input
                  id="chat-question"
                  type="text"
                  value={question}
                  maxLength={2000}
                  placeholder={text.messageLabel}
                  className="h-[52px] min-w-0 flex-1 rounded-full border-[1.5px] border-line-strong bg-surface px-4 text-base text-foreground focus:border-accent focus:outline-none"
                  onChange={(event) => setQuestion(event.target.value)}
                />
                <button
                  type="submit"
                  aria-label={text.send}
                  disabled={isBusy || !question.trim()}
                  className="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-accent text-white disabled:opacity-50"
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" />
                  </svg>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
