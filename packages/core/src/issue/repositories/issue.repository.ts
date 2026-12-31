import "server-only";

import prisma from "@turnover/core/lib/db";
import type { Prisma } from "@turnover/db/client";

const RESOLVED_ISSUE_INCLUDE = {
  unit: { select: { name: true } },
  appliance: { select: { category: true, brand: true, model: true } },
  resolvedByHandyman: { select: { name: true } },
} satisfies Prisma.IssueInclude;

class IssueRepository {
  create(
    data: Prisma.IssueUncheckedCreateInput,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.issue.create({ data });
  }

  findById(id: string, db: Prisma.TransactionClient = prisma) {
    return db.issue.findUnique({ where: { id } });
  }

  findDetailsById(id: string, db: Prisma.TransactionClient = prisma) {
    return db.issue.findUnique({
      where: { id },
      include: {
        unit: true,
        appliance: true,
        photos: { orderBy: { createdAt: "asc" } },
        followUps: { orderBy: { createdAt: "asc" } },
      },
    });
  }

  countPublicReportsByUnitIdSince(
    unitId: string,
    since: Date,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.issue.count({
      where: {
        unitId,
        reporterRole: { in: ["GUEST", "CLEANER"] },
        createdAt: { gte: since },
      },
    });
  }

  countByUnitId(unitId: string, db: Prisma.TransactionClient = prisma) {
    return db.issue.count({ where: { unitId } });
  }

  listOpenByUnitId(unitId: string, db: Prisma.TransactionClient = prisma) {
    return db.issue.findMany({
      where: { unitId, status: { not: "RESOLVED" } },
      orderBy: [{ isEmergency: "desc" }, { createdAt: "desc" }],
    });
  }

  listOpenByOrganizationId(
    organizationId: string,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.issue.findMany({
      where: { unit: { organizationId }, status: { not: "RESOLVED" } },
      include: { unit: { select: { name: true } } },
      orderBy: [{ isEmergency: "desc" }, { createdAt: "desc" }],
    });
  }

  listOpenForTodayByOrganizationId(
    organizationId: string,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.issue.findMany({
      where: { unit: { organizationId }, status: { not: "RESOLVED" } },
      select: {
        id: true,
        unitId: true,
        description: true,
        status: true,
        category: true,
        diagnosis: true,
        emergencyType: true,
        scheduledFor: true,
        scheduledTime: true,
        unit: { select: { name: true } },
        appliance: { select: { category: true, warrantyUntil: true } },
        handymanMessages: {
          where: { handymanId: { not: null } },
          select: { handyman: { select: { id: true, name: true } } },
          orderBy: { openedInWhatsAppAt: "desc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  findLastFixedByOrganizationId(
    organizationId: string,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.issue.findFirst({
      where: {
        unit: { organizationId },
        status: "RESOLVED",
        resolution: { not: "NOT_NEEDED" },
      },
      select: {
        appliance: { select: { category: true } },
        unit: { select: { name: true } },
      },
      orderBy: { resolvedAt: "desc" },
    });
  }

  listOpenForSummaryByOrganizationId(
    organizationId: string,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.issue.findMany({
      where: { unit: { organizationId }, status: { not: "RESOLVED" } },
      select: {
        id: true,
        unitId: true,
        applianceId: true,
        description: true,
        status: true,
        category: true,
        diagnosis: true,
        emergencyType: true,
        scheduledFor: true,
        scheduledTime: true,
        createdAt: true,
        unit: { select: { name: true } },
        appliance: { select: { category: true, brand: true, model: true } },
        handymanMessages: {
          select: { openedInWhatsAppAt: true },
          orderBy: { openedInWhatsAppAt: "desc" },
          take: 1,
        },
      },
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    });
  }

  listResolvedApplianceIssuesSinceByOrganizationId(
    organizationId: string,
    since: Date,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.issue.findMany({
      where: {
        unit: { organizationId },
        status: "RESOLVED",
        resolvedAt: { gte: since },
        applianceId: { not: null },
      },
      select: {
        id: true,
        unitId: true,
        applianceId: true,
        costRon: true,
        unit: { select: { name: true } },
        appliance: {
          select: {
            category: true,
            brand: true,
            model: true,
            purchasePriceRon: true,
          },
        },
      },
      orderBy: [{ resolvedAt: "desc" }, { id: "asc" }],
    });
  }

  listForQueryByOrganizationId(
    organizationId: string,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.issue.findMany({
      where: { unit: { organizationId } },
      select: {
        id: true,
        unitId: true,
        applianceId: true,
        description: true,
        status: true,
        emergencyType: true,
        scheduledFor: true,
        scheduledTime: true,
        resolution: true,
        resolvedByHandymanId: true,
        costRon: true,
        resolvedAt: true,
        createdAt: true,
        unit: { select: { name: true } },
        appliance: { select: { category: true, brand: true, model: true } },
        resolvedByHandyman: { select: { name: true } },
      },
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    });
  }

  listResolvedByUnitId(unitId: string, db: Prisma.TransactionClient = prisma) {
    return db.issue.findMany({
      where: { unitId, status: "RESOLVED" },
      include: RESOLVED_ISSUE_INCLUDE,
      orderBy: { resolvedAt: "desc" },
    });
  }

  listResolvedByApplianceId(
    applianceId: string,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.issue.findMany({
      where: { applianceId, status: "RESOLVED" },
      include: RESOLVED_ISSUE_INCLUDE,
      orderBy: { resolvedAt: "desc" },
    });
  }

  listResolvedByOrganizationId(
    organizationId: string,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.issue.findMany({
      where: { unit: { organizationId }, status: "RESOLVED" },
      include: RESOLVED_ISSUE_INCLUDE,
      orderBy: { resolvedAt: "desc" },
    });
  }

  update(
    id: string,
    data: Prisma.IssueUncheckedUpdateInput,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.issue.update({ where: { id }, data });
  }

  replaceAppliance(
    id: string,
    fromApplianceId: string | null,
    toApplianceId: string | null,
    db: Prisma.TransactionClient = prisma,
  ) {
    return db.issue.updateMany({
      where: { id, applianceId: fromApplianceId },
      data: { applianceId: toApplianceId },
    });
  }
}

const issueRepository = new IssueRepository();
export default issueRepository;
