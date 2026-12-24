import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import CopyButton from "@/components/copy-button";
import StatusChip from "@/components/status-chip";
import OrganizationInvitationCancelButton from "@/features/organization/components/team/organization-invitation-cancel-button";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function OrganizationPendingInvitationList({
  invitations,
  language,
}: Readonly<{
  invitations: ReadonlyArray<{
    id: string;
    email: string;
    expiresAt: Date;
    invitationUrl: string;
  }>;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language];
  const dateFormat = new Intl.DateTimeFormat(text.locale, {
    dateStyle: "medium",
    timeZone: "Europe/Bucharest",
  });

  return (
    <section className="flex flex-col gap-1 border-t border-line pt-3">
      <h2 className="text-xs font-semibold tracking-wider text-muted uppercase">
        {text.team.pendingTitle}
      </h2>
      {invitations.length === 0 ? (
        <p className="py-2 text-[13px] text-muted">{text.team.noPending}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {invitations.map((invitation) => (
            <li key={invitation.id} className="flex flex-col gap-2 py-3">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full border-[1.5px] border-dashed border-line-strong bg-surface text-sm font-bold text-muted"
                >
                  ?
                </span>
                <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                  <p className="w-full truncate text-[15px] leading-5 font-semibold">
                    {invitation.email}
                  </p>
                  <StatusChip tone="attention">
                    {text.team.expires(dateFormat.format(invitation.expiresAt))}
                  </StatusChip>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <CopyButton
                  text={invitation.invitationUrl}
                  copyLabel={text.copyLink}
                  copiedLabel={text.copied}
                  copyFailedLabel={text.copyFailed}
                />
                <OrganizationInvitationCancelButton
                  invitation={invitation}
                  language={language}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
