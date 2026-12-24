import type organizationService from "@turnover/core/organization/services/organization.service";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import { removeManager } from "@/features/organization/actions/organization.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

type Members = Awaited<
  ReturnType<typeof organizationService.getTeam>
>["members"];

export default function OrganizationMemberList({
  members,
  currentUserId,
  canRemoveManagers,
  language,
}: Readonly<{
  members: Members;
  currentUserId: string;
  canRemoveManagers: boolean;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language].team;

  return (
    <ul className="flex flex-col divide-y divide-line">
      {members.map((member) => {
        const name = member.user.name ?? member.user.email;
        return (
          <li
            key={member.userId}
            className="flex min-h-16 items-center gap-3 py-2"
          >
            <span
              aria-hidden="true"
              className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${member.userId === currentUserId ? "bg-accent-tint text-accent-strong" : "bg-surface-muted text-foreground-soft"}`}
            >
              {name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] leading-5 font-semibold">
                {name}
              </p>
              <p className="truncate text-[13px] leading-[18px] text-muted">
                {member.role === "OWNER" ? text.owner : text.manager}
                {name !== member.user.email && ` · ${member.user.email}`}
              </p>
            </div>
            {canRemoveManagers && member.role === "MANAGER" && (
              <form action={removeManager}>
                <input type="hidden" name="userId" value={member.userId} />
                <Button type="submit" variant="danger">
                  {text.remove}
                </Button>
              </form>
            )}
          </li>
        );
      })}
    </ul>
  );
}
