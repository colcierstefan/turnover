import "server-only";

import prisma from "@turnover/core/lib/db";
import type { Prisma } from "@turnover/db/client";
import type { AiUsageKind } from "@turnover/db/enums";

type AiUsageKey = Readonly<{
  organizationId: string;
  month: string;
  kind: AiUsageKind;
}>;

class AiUsageRepository {
  async getCount(key: AiUsageKey, db: Prisma.TransactionClient = prisma) {
    const usage = await db.aiUsage.findUnique({
      where: { organizationId_month_kind: key },
    });
    return usage?.count ?? 0;
  }

  async createIfMissing(
    key: AiUsageKey,
    db: Prisma.TransactionClient = prisma,
  ) {
    await db.aiUsage.createMany({
      data: { ...key, count: 0 },
      skipDuplicates: true,
    });
  }

  async incrementIfBelow(
    key: AiUsageKey,
    limit: number,
    db: Prisma.TransactionClient = prisma,
  ) {
    const { count } = await db.aiUsage.updateMany({
      where: { ...key, count: { lt: limit } },
      data: { count: { increment: 1 } },
    });
    return count === 1;
  }
}

const aiUsageRepository = new AiUsageRepository();
export default aiUsageRepository;
