"use client";

import { useActionState } from "react";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import Form from "@/components/form";
import Input from "@/components/input";
import { scheduleIssueVisit } from "@/features/issue/actions/issue.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueScheduleForm({
  issueId,
  scheduledFor,
  today,
  scheduledTime,
  language,
}: Readonly<{
  issueId: string;
  scheduledFor: string | null;
  today: string;
  scheduledTime: string | null;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language].repair;
  const [error, formAction, isPending] = useActionState(
    scheduleIssueVisit,
    null,
  );

  return (
    <Form action={formAction} className="flex flex-col gap-3.5">
      <input type="hidden" name="issueId" value={issueId} />
      <div className="grid grid-cols-2 gap-2.5">
        <Input
          label={text.visitDateLabel}
          name="scheduledFor"
          type="date"
          defaultValue={scheduledFor ?? ""}
          min={today}
          required
        />
        <Input
          label={text.visitTimeLabel}
          name="scheduledTime"
          type="time"
          defaultValue={scheduledTime ?? ""}
        />
      </div>
      {error && <p className="text-sm text-emergency-text">{error}</p>}
      <Button
        type="submit"
        variant="secondary"
        disabled={isPending}
        className="w-full"
      >
        {text.saveVisit}
      </Button>
    </Form>
  );
}
