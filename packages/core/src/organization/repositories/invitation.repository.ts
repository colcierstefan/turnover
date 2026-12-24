import "server-only";

import prisma from "@turnover/core/lib/db";
import type { Prisma } from "@turnover/db/client";

class InvitationRepository {
  create(
    data: Prisma.InvitationUncheckedCreateInput,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.invitation.create({ data });
  }

  findByToken(token: string, db: Prisma.TransactionClient = prisma) {
    return db.invitation.findUnique({
      where: { token },
      include: { organization: true },
    });
  }

  listPendingByOrganizationId(
    organizationId: string,
    now: Date,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.invitation.findMany({
      where: { organizationId, acceptedAt: null, expiresAt: { gt: now } },
      orderBy: { createdAt: "desc" },
    });
  }

  deletePending(
    id: string,
    organizationId: string,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.invitation.deleteMany({
      where: { id, organizationId, acceptedAt: null },
    });
  }

  markAccepted(
    id: string,
    acceptedAt: Date,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.invitation.update({ where: { id }, data: { acceptedAt } });
  }
}

const invitationRepository = new InvitationRepository();
export default invitationRepository;
