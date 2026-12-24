"use client";

import { useActionState } from "react";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import Form from "@/components/form";
import Input from "@/components/input";
import { updateContactPhone } from "@/features/organization/actions/organization.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function OrganizationContactPhoneForm({
  contactPhone,
  language,
}: Readonly<{ contactPhone: string | null; language: UserLanguage }>) {
  const text = MANAGER_TEXT[language];
  const [state, formAction, isPending] = useActionState(
    updateContactPhone,
    null,
  );

  return (
    <Form action={formAction} className="flex flex-col gap-2.5">
      <div className="flex items-end gap-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <Input
            label={text.team.contactPhoneLabel}
            name="contactPhone"
            type="tel"
            placeholder="+40 712 345 678"
            defaultValue={contactPhone ?? ""}
            className="tabular-nums"
            required
          />
        </div>
        <Button type="submit" disabled={isPending}>
          {text.save}
        </Button>
      </div>
      <p className="text-[13px] leading-[18px] text-muted">
        {text.team.emergencyContactIntro}
      </p>
      {state && "error" in state && (
        <p className="text-sm text-emergency-text">{state.error}</p>
      )}
      {state && "isSaved" in state && (
        <p className="text-sm text-accent-strong">{text.team.saved}</p>
      )}
    </Form>
  );
}
