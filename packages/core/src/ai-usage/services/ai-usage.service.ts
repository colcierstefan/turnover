import "server-only";

import { AI_USAGE_TIME_ZONE } from "@turnover/core/ai-usage/constants/ai-usage.constants";
import aiUsageRepository from "@turnover/core/ai-usage/repositories/ai-usage.repository";
import type { ReachedAiLimit } from "@turnover/core/ai-usage/types/ai-usage.types";
import env from "@turnover/core/config/env.config";
import { toIsoDate, toZonedIsoDate } from "@turnover/core/utils/date.utils";
import type { AiUsageKind } from "@turnover/db/enums";

const MONTHLY_LIMITS: Record<AiUsageKind, number> = {
  CHAT: env.aiMonthlyLimits.chat,
  DIAGNOSIS: env.aiMonthlyLimits.diagnosis,
  OTHER: env.aiMonthlyLimits.other,
};

class AiUsageService {
  async takeUse(
    organizationId: string,
    kind: AiUsageKind,
  ): Promise<ReachedAiLimit | null> {
    const limit = MONTHLY_LIMITS[kind];
    if (limit === 0) return { availableAgainOn: null };

    const month = getCurrentMonth();
    const key = { organizationId, month, kind };
    await aiUsageRepository.createIfMissing(key);
    return (await aiUsageRepository.incrementIfBelow(key, limit))
      ? null
      : { availableAgainOn: getFirstDayOfNextMonth(month) };
  }

  async getReachedLimit(
    organizationId: string,
    kind: AiUsageKind,
  ): Promise<ReachedAiLimit | null> {
    const limit = MONTHLY_LIMITS[kind];
    if (limit === 0) return { availableAgainOn: null };

    const month = getCurrentMonth();
    const count = await aiUsageRepository.getCount({
      organizationId,
      month,
      kind,
    });
    return count < limit
      ? null
      : { availableAgainOn: getFirstDayOfNextMonth(month) };
  }
}

const getCurrentMonth = () =>
  toZonedIsoDate(new Date(), AI_USAGE_TIME_ZONE).slice(0, 7);

const getFirstDayOfNextMonth = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);
  return toIsoDate(new Date(Date.UTC(year, monthNumber, 1)));
};

const aiUsageService = new AiUsageService();
export default aiUsageService;
