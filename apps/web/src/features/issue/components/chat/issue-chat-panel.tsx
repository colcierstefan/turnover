"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";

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
  const lastMessage = messages.at(-1);
  const isThinking =
    isBusy && (lastMessage?.role !== "assistant" || !getText(lastMessage));
  const lastQuestionId = messages.findLast(({ role }) => role === "user")?.id;
  const lastQuestionRef = useRef<HTMLLIElement>(null);
  const questionInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const lastQuestion = lastQuestionRef.current;
    if (isBusy && lastQuestion && lastQuestion.getBoundingClientRect().top > 16)
      lastQuestion.scrollIntoView({ block: "start" });
  }, [messages, isBusy]);

  const ask = (value: string) => {
    if (!value.trim() || isBusy) return;
    sendMessage({ text: value.trim() });
    setQuestion("");
    // While the iPhone keyboard is open, the first answer sits above the visible part of the page.
    if (window.matchMedia("(pointer: coarse)").matches)
      questionInputRef.current?.blur();
  };

  return (
    <div className="flex flex-col gap-4">
      {messages.length === 0 && !reachedLimit && (
        <>
          <p className="text-[17px] leading-[1.45]">{text.intro}</p>
          <ul className="flex flex-col items-start gap-2">
            {text.examples.map((example) => (
              <li key={example}>
                <button
                  type="button"
                  className="flex min-h-11 items-center rounded-[14px] bg-accent-tint px-4 py-2.5 text-left text-[15px] leading-snug font-semibold"
                  onClick={() => ask(example)}
                >
                  {example}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <ol className="flex flex-col gap-4">
        {messages.map((message) =>
          message.role === "user" ? (
            <li
              key={message.id}
              ref={message.id === lastQuestionId ? lastQuestionRef : undefined}
              className="max-w-[75%] scroll-mt-4 self-end rounded-2xl rounded-br-[4px] bg-accent-tint px-4 py-3 leading-snug font-medium"
            >
              <span className="sr-only">{text.you}: </span>
              <p className="break-words whitespace-pre-wrap">
                {getText(message)}
              </p>
            </li>
          ) : (
            getText(message) && (
              <li key={message.id} className="mr-6 text-[17px] leading-[1.45]">
                <span className="sr-only">{text.assistant}: </span>
                <p className="break-words whitespace-pre-wrap">
                  {getText(message)}
                </p>
              </li>
            )
          ),
        )}
      </ol>
      {isThinking && (
        <p className="text-[17px] leading-[1.45] text-muted">{text.thinking}</p>
      )}
      {error && !reachedLimit && !isCheckingLimit && (
        <p className="rounded-2xl bg-attention-tint px-4 py-3 text-[15px] leading-snug text-attention-text">
          {text.failed}
        </p>
      )}
      <div className="fixed inset-x-0 bottom-tab-bar z-10 bg-background">
        <div className="mx-auto max-w-md px-4 pt-2.5 pb-3">
          {reachedLimit ? (
            <AiLimitNote
              topic="chat"
              reachedLimit={reachedLimit}
              language={language}
            />
          ) : (
            <form
              className="flex items-center gap-1.5 rounded-[18px] bg-field p-1.5 has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-focus"
              onSubmit={(event) => {
                event.preventDefault();
                ask(question);
              }}
            >
              <label htmlFor="chat-question" className="sr-only">
                {text.messageLabel}
              </label>
              <input
                ref={questionInputRef}
                id="chat-question"
                type="text"
                value={question}
                maxLength={2000}
                placeholder={text.messageLabel}
                className="h-12 min-w-0 flex-1 bg-transparent pl-3 text-[17px] outline-none"
                onChange={(event) => setQuestion(event.target.value)}
              />
              <button
                type="submit"
                aria-label={text.send}
                disabled={isBusy || !question.trim()}
                className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-accent text-white disabled:opacity-50"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 19V5M5 12l7-7 7 7" />
                </svg>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

const getText = (message: UIMessage) =>
  message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");
