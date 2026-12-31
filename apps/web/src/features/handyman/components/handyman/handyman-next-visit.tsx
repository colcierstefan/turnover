import Link from "next/link";

import type { HandymanTrade } from "@turnover/core/handyman/constants/handyman.constants";
import type issueService from "@turnover/core/issue/services/issue.service";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Lamplight from "@/components/lamplight";
import ToolboxDrawing from "@/components/toolbox-drawing";
import HandymanContactLinks from "@/features/handyman/components/handyman/handyman-contact-links";
import IssueVisitText from "@/features/issue/components/issue/issue-visit-text";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function HandymanNextVisit({
  visit,
  handyman,
  language,
}: Readonly<{
  visit: NonNullable<Awaited<ReturnType<typeof issueService.getNextVisit>>>;
  handyman: Readonly<{
    name: string;
    phone: string;
    trades: ReadonlyArray<HandymanTrade>;
  }>;
  language: UserLanguage;
}>) {
  const { issue: issueText, appliance: applianceText } = MANAGER_TEXT[language];

  return (
    <article className="relative flex min-h-[262px] flex-col overflow-hidden rounded-[20px] bg-accent p-4.5 text-white">
      <Lamplight className="-top-12 -right-28 size-90" />
      <ToolboxDrawing className="absolute -right-8 bottom-22 h-33 w-44" />
      <p className="relative text-[15px] font-medium text-lamp-light">
        {visit.scheduledFor && (
          <IssueVisitText
            scheduledFor={visit.scheduledFor}
            scheduledTime={visit.scheduledTime}
            handymanName={null}
            language={language}
          />
        )}
      </p>
      <h2 className="relative mt-1 line-clamp-3 text-[30px] leading-[1.08] font-semibold tracking-[-0.03em] break-words">
        {handyman.name}
      </h2>
      <div className="relative mt-2 mb-5 flex w-[calc(100%-146px)] flex-col gap-2 text-[15px] leading-snug text-accent-muted">
        <p className="break-words">
          {handyman.trades.map((trade) => issueText.trades[trade]).join(", ")}
        </p>
        <Link
          href={`/units/${visit.unitId}/issues/${visit.id}?from=handymen`}
          className="flex min-h-11 flex-col justify-center"
        >
          <span className="line-clamp-3 font-semibold break-words text-white underline underline-offset-4">
            {visit.diagnosis?.problemTitle ??
              (visit.appliance
                ? applianceText.categories[visit.appliance.category]
                : visit.description)}
          </span>
          <span className="line-clamp-2 break-words">{visit.unit.name}</span>
        </Link>
      </div>
      <div className="relative mt-auto flex flex-col">
        <HandymanContactLinks
          handyman={handyman}
          look="labelled"
          language={language}
        />
      </div>
    </article>
  );
}
