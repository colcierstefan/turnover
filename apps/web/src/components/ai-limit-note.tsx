import type { ReachedAiLimit } from "@turnover/core/ai-usage/types/ai-usage.types";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import {
  MANAGER_TEXT,
  type AiLimitTopic,
} from "@/features/user/constants/manager-text.constants";

export default function AiLimitNote({
  topic,
  reachedLimit,
  language,
}: Readonly<{
  topic: AiLimitTopic;
  reachedLimit: ReachedAiLimit;
  language: UserLanguage;
}>) {
  const { locale, aiLimits } = MANAGER_TEXT[language];
  const text = aiLimits[topic];
  const dateFormat = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

  return (
    <p className="rounded-2xl bg-attention-tint px-4 py-3 text-[15px] leading-snug text-attention-text">
      {reachedLimit.availableAgainOn
        ? text.usedUp(
            dateFormat.format(new Date(reachedLimit.availableAgainOn)),
          )
        : text.off}
    </p>
  );
}
