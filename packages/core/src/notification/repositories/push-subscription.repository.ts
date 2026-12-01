import "server-only";

import prisma from "@turnover/core/lib/db";
import type { Prisma } from "@turnover/db/client";

class PushSubscriptionRepository {
  upsertByEndpoint(
    data: Prisma.PushSubscriptionUncheckedCreateInput,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.pushSubscription.upsert({
      where: { endpoint: data.endpoint },
      create: data,
      update: data,
    });
  }

  listByOrganizationId(
    organizationId: string,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.pushSubscription.findMany({
      where: { user: { membership: { organizationId } } },
      include: { user: { select: { language: true } } },
    });
  }

  deleteByUserIdAndEndpoint(
    userId: string,
    endpoint: string,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.pushSubscription.deleteMany({ where: { userId, endpoint } });
  }

  delete(id: string, db: Prisma.TransactionClient = prisma) {
    return db.pushSubscription.delete({ where: { id } });
  }
}

const pushSubscriptionRepository = new PushSubscriptionRepository();
export default pushSubscriptionRepository;
