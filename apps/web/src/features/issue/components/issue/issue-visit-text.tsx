import { VISIT_TIME_ZONE } from "@turnover/core/issue/constants/issue.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";
import {
  countDaysBetween,
  toIsoDate,
  toZonedIsoDate,
} from "@turnover/core/utils/date.utils";

import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueVisitText({
  scheduledFor,
  scheduledTime,
  handymanName,
  language,
}: Readonly<{
  scheduledFor: Date;
  scheduledTime: string | null;
  handymanName: string | null;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language].visit;
  const inDays = countDaysBetween(
    toZonedIsoDate(new Date(), VISIT_TIME_ZONE),
    toIsoDate(scheduledFor),
  );
  const writeVisit = inDays < 0 ? text.wasDue : text.coming;

  return writeVisit(
    handymanName,
    getDayText(scheduledFor, inDays, language),
    scheduledTime,
  );
}

const getDayText = (
  scheduledFor: Date,
  inDays: number,
  language: UserLanguage,
) => {
  const { locale, visit: text } = MANAGER_TEXT[language];
  if (inDays === -1) return text.yesterday;
  if (inDays === 0) return text.today;
  if (inDays === 1) return text.tomorrow;
  if (inDays > 1 && inDays < 7) {
    return text.onWeekday(
      new Intl.DateTimeFormat(locale, {
        weekday: "long",
        timeZone: "UTC",
      }).format(scheduledFor),
    );
  }
  return text.onDate(
    new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    }).format(scheduledFor),
  );
};
