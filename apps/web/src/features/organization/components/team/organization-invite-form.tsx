"use client";

import { useActionState } from "react";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import CopyButton from "@/components/copy-button";
import Form from "@/components/form";
import Input from "@/components/input";
import { inviteManager } from "@/features/organization/actions/organization.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function OrganizationInviteForm({
  organizationName,
  language,
}: Readonly<{ organizationName: string; language: UserLanguage }>) {
  const text = MANAGER_TEXT[language];
  const [state, formAction, isPending] = useActionState(inviteManager, null);

  return (
    <div className="flex flex-col gap-3">
      <Form
        key={state && "invitationUrl" in state ? state.invitationUrl : null}
        action={formAction}
        className="flex flex-col gap-3"
      >
        <Input
          label={text.team.managerEmailLabel}
          name="email"
          type="email"
          placeholder="name@example.com"
          required
        />
        {state && "error" in state && (
          <p className="text-sm text-emergency-text">{state.error}</p>
        )}
        <Button type="submit" disabled={isPending}>
          {text.team.createInvite}
        </Button>
      </Form>
      {state && "invitationUrl" in state && (
        <>
          <div className="flex min-h-[52px] items-center gap-2 rounded-xl border-[1.5px] border-accent-line bg-surface py-1.5 pr-1.5 pl-3.5">
            <p className="min-w-0 flex-1 truncate text-[13px] text-foreground-soft">
              {state.invitationUrl}
            </p>
            <CopyButton
              text={state.invitationUrl}
              copyLabel={text.copyLink}
              copiedLabel={text.copied}
              copyFailedLabel={text.copyFailed}
            />
          </div>
          <p className="text-[13px] leading-[18px] text-foreground-soft">
            {text.team.sendLink(state.email)}
          </p>
          <a
            className="flex min-h-12 items-center justify-center rounded-xl border-[1.5px] border-accent bg-surface px-5 text-[15px] font-semibold text-accent-strong"
            href={`https://wa.me/?text=${encodeURIComponent(
              text.team.whatsAppMessage(organizationName, state.invitationUrl),
            )}`}
            target="_blank"
            rel="noreferrer"
          >
            {text.team.shareOnWhatsApp}
          </a>
        </>
      )}
    </div>
  );
}
