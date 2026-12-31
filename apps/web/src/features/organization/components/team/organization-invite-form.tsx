"use client";

import { useActionState } from "react";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import { BUTTON_CLASSES } from "@/components/button.constants";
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
          <p className="text-sm text-attention-text">{state.error}</p>
        )}
        <Button type="submit" disabled={isPending}>
          {text.team.createInvite}
        </Button>
      </Form>
      {state && "invitationUrl" in state && (
        <>
          <div className="flex items-center gap-2 rounded-[20px] bg-background py-1.5 pr-1.5 pl-4">
            <p className="min-w-0 flex-1 truncate text-sm text-muted">
              {state.invitationUrl}
            </p>
            <CopyButton
              text={state.invitationUrl}
              copyLabel={text.copyLink}
              copiedLabel={text.copied}
              copyFailedLabel={text.copyFailed}
            />
          </div>
          <p className="text-sm text-muted">
            {text.team.sendLink(state.email)}
          </p>
          <a
            className={BUTTON_CLASSES.primary}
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
