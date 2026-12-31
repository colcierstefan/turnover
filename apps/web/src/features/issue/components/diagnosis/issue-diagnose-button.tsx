"use client";

import { useState, useTransition, type ComponentProps } from "react";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import { diagnoseIssue } from "@/features/issue/actions/issue.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueDiagnoseButton({
  issueId,
  isDiagnosed,
  variant,
  language,
}: Readonly<{
  issueId: string;
  isDiagnosed: boolean;
  variant: ComponentProps<typeof Button>["variant"];
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language].issue;
  const [isPending, startTransition] = useTransition();
  const [hasFailed, setHasFailed] = useState(false);

  return (
    <>
      {hasFailed && (
        <p className="text-sm text-attention-text">{text.diagnoseFailed}</p>
      )}
      <Button
        type="button"
        variant={variant}
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            setHasFailed(false);
            try {
              await diagnoseIssue({ issueId });
            } catch {
              setHasFailed(true);
            }
          })
        }
      >
        {isPending
          ? text.diagnosing
          : isDiagnosed
            ? text.diagnoseAgain
            : text.diagnose}
      </Button>
    </>
  );
}
