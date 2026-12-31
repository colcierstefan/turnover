import "server-only";

import { randomUUID } from "node:crypto";

import aiUsageService from "@turnover/core/ai-usage/services/ai-usage.service";
import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import applianceService from "@turnover/core/appliance/services/appliance.service";
import handymanService from "@turnover/core/handyman/services/handyman.service";
import {
  ISSUE_SUMMARY_MIN_OPEN_ISSUES,
  ISSUE_SUMMARY_REPEAT_WINDOW_DAYS,
  MAX_REPORTS_PER_UNIT_PER_HOUR,
  REPAIR_HISTORY_TIME_ZONE,
  VISIT_TIME_ZONE,
} from "@turnover/core/issue/constants/issue.constants";
import issueFollowUpRepository from "@turnover/core/issue/repositories/issue-follow-up.repository";
import issuePhotoRepository from "@turnover/core/issue/repositories/issue-photo.repository";
import issueSummaryRepository from "@turnover/core/issue/repositories/issue-summary.repository";
import issueRepository from "@turnover/core/issue/repositories/issue.repository";
import {
  issueDiagnosisInputSchema,
  storedIssueDiagnosisSchema,
} from "@turnover/core/issue/schemas/issue-diagnosis.schema";
import {
  issueSummaryContentSchema,
  issueSummaryInputSchema,
  type IssueSummaryContent,
} from "@turnover/core/issue/schemas/issue-summary.schema";
import type {
  AnswerIssueFollowUpsInput,
  ChangeIssueApplianceInput,
  CloseIssueInput,
  IssueListFilters,
  RepairCostFilters,
  ReportedIssueInput,
  ReportIssueAsManagerInput,
  ScheduleIssueVisitInput,
  SubmitIssueReportInput,
} from "@turnover/core/issue/schemas/issue.schema";
import {
  reportTriageInputSchema,
  type UnitAppliance,
} from "@turnover/core/issue/schemas/report-triage.schema";
import {
  selfHelpTipsInputSchema,
  selfHelpTipsOutputSchema,
} from "@turnover/core/issue/schemas/self-help-tips.schema";
import issueDiagnosisService from "@turnover/core/issue/services/issue-diagnosis.service";
import issueSummaryService from "@turnover/core/issue/services/issue-summary.service";
import reportTriageService from "@turnover/core/issue/services/report-triage.service";
import selfHelpTipsService from "@turnover/core/issue/services/self-help-tips.service";
import type { IssueReportStep } from "@turnover/core/issue/types/issue-report.types";
import { getWarrantyStatus } from "@turnover/core/issue/utils/appliance-warranty.utils";
import {
  findNextVisit,
  groupIssuesForToday,
} from "@turnover/core/issue/utils/issue-next-step.utils";
import {
  filterIssues,
  sumRepairCosts,
} from "@turnover/core/issue/utils/issue-query.utils";
import {
  buildIssueSummaryFacts,
  getIssueSummaryFactsFingerprint,
} from "@turnover/core/issue/utils/issue-summary.utils";
import {
  findReportedAppliance,
  listReportableCategories,
} from "@turnover/core/issue/utils/reported-appliance.utils";
import {
  NotFoundError,
  TooManyRequestsError,
  ValidationError,
} from "@turnover/core/lib/errors";
import logger from "@turnover/core/lib/logger";
import { bucket } from "@turnover/core/lib/storage";
import notificationService from "@turnover/core/notification/services/notification.service";
import organizationService from "@turnover/core/organization/services/organization.service";
import unitService from "@turnover/core/unit/services/unit.service";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";
import { toIsoDate, toZonedIsoDate } from "@turnover/core/utils/date.utils";
import { getUnitStoragePrefix } from "@turnover/core/utils/storage.utils";

type Issue = NonNullable<Awaited<ReturnType<typeof issueRepository.findById>>>;
type IssueDetails = NonNullable<
  Awaited<ReturnType<typeof issueRepository.findDetailsById>>
>;
type ResolvedIssue = Awaited<
  ReturnType<typeof issueRepository.listResolvedByUnitId>
>[number];
type ReportedUnitAppliance = Readonly<UnitAppliance & { id: string }>;
type Manager = Readonly<{
  id: string;
  name: string | null;
  language: UserLanguage;
}>;

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

class IssueService {
  async listReportableCategories(reportToken: string) {
    return listReportableCategories(
      await applianceService.listAppliancesByReportToken(reportToken),
    );
  }

  async submitReport(input: SubmitIssueReportInput): Promise<IssueReportStep> {
    const unit = await getReportedUnit(input.reportToken);
    const appliances = await applianceService.listAppliancesByReportToken(
      input.reportToken,
    );
    const appliance = findReportedAppliance(
      appliances,
      input.applianceCategory,
    );
    const recentCount = await issueRepository.countPublicReportsByUnitIdSince(
      unit.id,
      new Date(Date.now() - HOUR_MS),
    );
    if (recentCount >= MAX_REPORTS_PER_UNIT_PER_HOUR) {
      return submitEmergencyOverLimit(unit.id, input, appliances, appliance);
    }

    const issue = await issueRepository.create({
      unitId: unit.id,
      applianceId: appliance?.id ?? null,
      reporterRole: input.reporterRole,
      reporterName: input.reporterName,
      reporterLanguage: input.reporterLanguage,
      description: input.description,
    });
    const photos = await saveIssuePhotos(issue, input.photos);

    let triage;
    try {
      triage = await reportTriageService.triage(
        reportTriageInputSchema.parse({
          ...toReport(issue, appliances),
          photos,
        }),
      );
    } catch (error) {
      logger.error({ err: error, issueId: issue.id }, "Report triage failed");
      return { step: "SENT", issueId: issue.id };
    }

    if (triage.emergencyType) {
      await issueRepository.update(issue.id, {
        isEmergency: true,
        emergencyType: triage.emergencyType,
      });
      return {
        step: "EMERGENCY",
        issueId: issue.id,
        emergencyType: triage.emergencyType,
      };
    }

    if (triage.questions.length > 0) {
      const followUps = await issueFollowUpRepository.createMany(
        triage.questions.map((question) => ({ issueId: issue.id, question })),
      );
      return {
        step: "FOLLOW_UPS",
        issueId: issue.id,
        followUps: followUps.map(({ id, question }) => ({ id, question })),
      };
    }

    return suggestTips(issue, unit.organizationId, appliances);
  }

  async answerFollowUps(
    input: AnswerIssueFollowUpsInput,
  ): Promise<IssueReportStep> {
    const { issue, unit } = await getOpenReportedIssue(input);
    const followUps = await issueFollowUpRepository.listByIssueId(issue.id);
    for (const { followUpId, answer } of input.answers) {
      if (!followUps.some((followUp) => followUp.id === followUpId)) {
        throw new NotFoundError(
          `Follow-up ${followUpId} is not on issue ${issue.id}`,
        );
      }
      await issueFollowUpRepository.update(followUpId, {
        answer: answer || null,
      });
    }

    const appliances = await applianceService.listAppliancesByReportToken(
      input.reportToken,
    );
    return suggestTips(issue, unit.organizationId, appliances);
  }

  async markFixedByReporter(input: ReportedIssueInput) {
    const { issue } = await getOpenReportedIssue(input);
    await issueRepository.update(issue.id, {
      status: "RESOLVED",
      resolution: "FIXED_BY_REPORTER",
      resolvedAt: new Date(),
    });
  }

  async confirmStillBrokenByReporter(input: ReportedIssueInput) {
    await getOpenReportedIssue(input);
  }

  async diagnoseReportedIssue(
    issueId: string,
    reportedCategory: ApplianceCategory | null,
  ) {
    const issue = await getIssueDetails(issueId);
    const reportedAppliance = findReportedAppliance(
      await applianceService.listAppliancesByUnitId(issue.unitId),
      reportedCategory,
    );
    const isApplianceSetByManager =
      issue.applianceId !== (reportedAppliance?.id ?? null);
    const ownerLanguage = await organizationService.getOwnerLanguage(
      issue.unit.organizationId,
    );
    let likelyCause = null;
    try {
      likelyCause = await diagnose(
        issue,
        ownerLanguage ?? issue.reporterLanguage,
        isApplianceSetByManager,
      );
    } catch (error) {
      logger.error({ err: error, issueId }, "Issue diagnosis failed");
    }
    await notificationService.notifyNewIssue(
      toNewIssue(issue, likelyCause),
      null,
    );
  }

  async diagnoseIssue(manager: Manager, issueId: string) {
    const issue = await getIssueDetails(issueId);
    await unitService.getUnit(manager.id, issue.unitId);
    await diagnose(issue, manager.language, issue.applianceId !== null);
  }

  async reportIssueAsManager(
    manager: Manager,
    input: ReportIssueAsManagerInput,
  ) {
    await unitService.getUnit(manager.id, input.unitId);
    if (input.applianceId) {
      await requireUnitAppliance(input.unitId, input.applianceId);
    }
    const issue = await issueRepository.create({
      unitId: input.unitId,
      applianceId: input.applianceId,
      reporterRole: "MANAGER",
      reporterName: manager.name,
      reporterLanguage: manager.language,
      description: input.description,
    });
    await saveIssuePhotos(issue, input.photos);
    const details = await getIssueDetails(issue.id);
    let likelyCause = null;
    try {
      likelyCause = await diagnose(
        details,
        manager.language,
        details.applianceId !== null,
      );
    } catch (error) {
      logger.error({ err: error, issueId: issue.id }, "Issue diagnosis failed");
    }
    await notificationService.notifyNewIssue(
      toNewIssue(details, likelyCause),
      manager.id,
    );
    return issue;
  }

  async getIssue(userId: string, issueId: string) {
    const issue = await getIssueDetails(issueId);
    await unitService.getUnit(userId, issue.unitId);
    return {
      ...issue,
      costRon: issue.costRon?.toNumber() ?? null,
      selfHelpTips: selfHelpTipsOutputSchema.shape.tips
        .nullable()
        .parse(issue.selfHelpTips),
      diagnosis: parseStoredDiagnosis(issue.diagnosis),
      appliance: issue.appliance && {
        id: issue.appliance.id,
        category: issue.appliance.category,
        brand: issue.appliance.brand,
        model: issue.appliance.model,
        warrantyUntil: issue.appliance.warrantyUntil,
        retiredAt: issue.appliance.retiredAt,
        warrantyStatus: getWarrantyStatus(
          issue.appliance.warrantyUntil,
          new Date(),
        ),
      },
    };
  }

  async listOpenIssuesForUser(userId: string) {
    const membership = await organizationService.requireMembership(userId);
    const issues = await issueRepository.listOpenByOrganizationId(
      membership.organizationId,
    );
    return issues.map((issue) => ({
      ...issue,
      diagnosis: parseStoredDiagnosis(issue.diagnosis),
    }));
  }

  async listIssuesForToday(userId: string) {
    const now = new Date();
    return groupIssuesForToday(
      await listOpenIssuesWithHandyman(userId, now),
      toZonedIsoDate(now, VISIT_TIME_ZONE),
    );
  }

  async getNextVisit(userId: string) {
    const now = new Date();
    return findNextVisit(
      await listOpenIssuesWithHandyman(userId, now),
      toZonedIsoDate(now, VISIT_TIME_ZONE),
    );
  }

  async getLastFixedIssue(userId: string) {
    const { organizationId } =
      await organizationService.requireMembership(userId);
    return issueRepository.findLastFixedByOrganizationId(organizationId);
  }

  async getIssueSummary(manager: Manager) {
    const { organizationId } = await organizationService.requireMembership(
      manager.id,
    );
    const openIssues =
      await issueRepository.listOpenForSummaryByOrganizationId(organizationId);
    if (openIssues.length < ISSUE_SUMMARY_MIN_OPEN_ISSUES) return null;

    const now = new Date();
    const closedIssues =
      await issueRepository.listResolvedApplianceIssuesSinceByOrganizationId(
        organizationId,
        new Date(now.getTime() - ISSUE_SUMMARY_REPEAT_WINDOW_DAYS * DAY_MS),
      );
    const facts = buildIssueSummaryFacts(openIssues, closedIssues, now);
    const factsFingerprint = getIssueSummaryFactsFingerprint(facts);
    const content = await getIssueSummaryContent(
      organizationId,
      manager.language,
      facts,
      factsFingerprint,
    );
    if (!content) return null;

    const issuesById = Object.fromEntries(
      [
        ...openIssues,
        ...closedIssues.map((issue) => ({ ...issue, description: null })),
      ].map((issue) => [
        issue.id,
        {
          id: issue.id,
          unitId: issue.unitId,
          unitName: issue.unit.name,
          applianceCategory: issue.appliance?.category ?? null,
          description: issue.description,
        },
      ]),
    );
    return {
      headline: content.headline,
      points: content.points.map((point) => ({
        text: point.text,
        issues: point.issueIds.map((id) => issuesById[id]),
      })),
    };
  }

  async listOrganizationIssues(
    userId: string,
    filters: IssueListFilters,
    today: string,
  ) {
    const { organizationId } =
      await organizationService.requireMembership(userId);
    if (filters.unitId) await unitService.getUnit(userId, filters.unitId);
    if (filters.applianceId) {
      await applianceService.getAppliance(userId, filters.applianceId);
    }
    if (filters.resolvedByHandymanId) {
      await handymanService.getHandyman(userId, filters.resolvedByHandymanId);
    }
    return filterIssues(
      await issueRepository.listForQueryByOrganizationId(organizationId),
      filters,
      today,
    );
  }

  async getRepairCosts(
    userId: string,
    { groupBy, ...filters }: RepairCostFilters,
    today: string,
  ) {
    const repairs = await this.listOrganizationIssues(
      userId,
      { ...filters, statuses: ["RESOLVED"] },
      today,
    );
    return sumRepairCosts(repairs, groupBy);
  }

  async changeIssueAppliance(userId: string, input: ChangeIssueApplianceInput) {
    const issue = await issueRepository.findById(input.issueId);
    if (!issue) throw new NotFoundError(`Issue ${input.issueId} not found`);
    await unitService.getUnit(userId, issue.unitId);
    if (input.applianceId) {
      await requireUnitAppliance(issue.unitId, input.applianceId);
    }
    await issueRepository.update(issue.id, { applianceId: input.applianceId });
  }

  async scheduleVisit(userId: string, input: ScheduleIssueVisitInput) {
    const { issue } = await getOpenManagedIssue(userId, input.issueId);
    await issueRepository.update(issue.id, {
      status: "SCHEDULED",
      scheduledFor: new Date(input.scheduledFor),
      scheduledTime: input.scheduledTime,
    });
  }

  async closeIssue(userId: string, input: CloseIssueInput) {
    const { issue, unit } = await getOpenManagedIssue(userId, input.issueId);
    if (input.resolvedByHandymanId) {
      await handymanService.requireOrganizationHandyman(
        unit.organizationId,
        input.resolvedByHandymanId,
      );
    }
    if (
      input.retireAppliance &&
      input.resolution === "REPLACED" &&
      issue.applianceId
    ) {
      await applianceService.retireAppliance(userId, issue.applianceId);
    }
    await issueRepository.update(issue.id, {
      status: "RESOLVED",
      resolution: input.resolution,
      costRon: input.costRon,
      costNote: input.costNote,
      resolvedByHandymanId: input.resolvedByHandymanId,
      resolvedAt: new Date(),
    });
  }

  async reopenIssue(userId: string, issueId: string) {
    const { issue } = await getManagedIssue(userId, issueId);
    if (issue.status !== "RESOLVED") {
      throw new ValidationError(`Issue ${issue.id} is not resolved`);
    }
    await issueRepository.update(issue.id, {
      status: await getReopenedStatus(issue),
      resolution: null,
      costRon: null,
      costNote: null,
      resolvedByHandymanId: null,
      resolvedAt: null,
    });
  }

  async getUnitRepairHistory(userId: string, unitId: string) {
    await unitService.getUnit(userId, unitId);
    return toRepairHistory(await issueRepository.listResolvedByUnitId(unitId));
  }

  async getApplianceRepairHistory(userId: string, applianceId: string) {
    await applianceService.getAppliance(userId, applianceId);
    return toRepairHistory(
      await issueRepository.listResolvedByApplianceId(applianceId),
    );
  }

  async listClosedIssuesForUser(userId: string) {
    const membership = await organizationService.requireMembership(userId);
    const issues = await issueRepository.listResolvedByOrganizationId(
      membership.organizationId,
    );
    return issues.map(toRepair);
  }

  async markIssueContacted(issueId: string) {
    const issue = await issueRepository.findById(issueId);
    if (!issue) throw new NotFoundError(`Issue ${issueId} not found`);
    if (issue.status === "NEW" || issue.status === "DIAGNOSED") {
      await issueRepository.update(issueId, { status: "CONTACTED" });
    }
  }

  async getIssuePhotoFile(userId: string, photoId: string) {
    const photo = await issuePhotoRepository.findById(photoId);
    if (!photo) throw new NotFoundError(`Issue photo ${photoId} not found`);
    const issue = await issueRepository.findById(photo.issueId);
    if (!issue) throw new NotFoundError(`Issue ${photo.issueId} not found`);
    await unitService.getUnit(userId, issue.unitId);
    return {
      contentType: photo.contentType,
      stream: bucket.file(photo.storagePath).createReadStream(),
    };
  }

  async listOpenIssues(userId: string, unitId: string) {
    await unitService.getUnit(userId, unitId);
    return issueRepository.listOpenByUnitId(unitId);
  }

  async countIssues(userId: string, unitId: string) {
    await unitService.getUnit(userId, unitId);
    return issueRepository.countByUnitId(unitId);
  }
}

const parseStoredDiagnosis = (diagnosis: Issue["diagnosis"]) =>
  storedIssueDiagnosisSchema.nullable().parse(diagnosis);

const submitEmergencyOverLimit = async (
  unitId: string,
  input: SubmitIssueReportInput,
  appliances: ReadonlyArray<ReportedUnitAppliance>,
  appliance: ReportedUnitAppliance | null,
): Promise<IssueReportStep> => {
  const triage = await reportTriageService
    .triage(
      reportTriageInputSchema.parse({
        description: input.description,
        reporterRole: input.reporterRole,
        reporterLanguage: input.reporterLanguage,
        appliances: appliances.map(({ category, brand, model }) => ({
          category,
          brand,
          model,
        })),
        pickedApplianceCategory: appliance?.category ?? null,
        photos: [],
      }),
    )
    .catch((error: unknown) => {
      logger.error(
        { err: error, unitId },
        "Report triage over the limit failed",
      );
      return null;
    });
  if (!triage?.emergencyType) {
    throw new TooManyRequestsError(
      `Unit ${unitId} reached ${MAX_REPORTS_PER_UNIT_PER_HOUR} reports this hour`,
    );
  }

  const issue = await issueRepository.create({
    unitId,
    applianceId: appliance?.id ?? null,
    reporterRole: input.reporterRole,
    reporterName: input.reporterName,
    reporterLanguage: input.reporterLanguage,
    description: input.description,
    isEmergency: true,
    emergencyType: triage.emergencyType,
  });
  await saveIssuePhotos(issue, input.photos);
  return {
    step: "EMERGENCY",
    issueId: issue.id,
    emergencyType: triage.emergencyType,
  };
};

const getReportedUnit = async (reportToken: string) => {
  const unit = await unitService.getUnitByReportToken(reportToken);
  if (!unit) throw new NotFoundError("This report link is no longer valid");
  return unit;
};

const getOpenReportedIssue = async (input: ReportedIssueInput) => {
  const unit = await getReportedUnit(input.reportToken);
  const issue = await issueRepository.findById(input.issueId);
  if (!issue || issue.unitId !== unit.id) {
    throw new NotFoundError(`Issue ${input.issueId} not found`);
  }
  if (issue.status !== "NEW" || issue.isEmergency) {
    throw new ValidationError(
      `Issue ${issue.id} is no longer open to the reporter`,
    );
  }
  return { issue, unit };
};

const listOpenIssuesWithHandyman = async (userId: string, now: Date) => {
  const { organizationId } =
    await organizationService.requireMembership(userId);
  const issues =
    await issueRepository.listOpenForTodayByOrganizationId(organizationId);
  return issues.map(({ handymanMessages, ...issue }) => {
    const handyman = handymanMessages.at(0)?.handyman;
    return {
      ...issue,
      diagnosis: parseStoredDiagnosis(issue.diagnosis),
      appliance: issue.appliance && {
        ...issue.appliance,
        warrantyStatus: getWarrantyStatus(issue.appliance.warrantyUntil, now),
      },
      handymanId: handyman?.id ?? null,
      handymanName: handyman?.name ?? null,
    };
  });
};

const getManagedIssue = async (userId: string, issueId: string) => {
  const issue = await issueRepository.findById(issueId);
  if (!issue) throw new NotFoundError(`Issue ${issueId} not found`);
  const unit = await unitService.getUnit(userId, issue.unitId);
  return { issue, unit };
};

const getOpenManagedIssue = async (userId: string, issueId: string) => {
  const managed = await getManagedIssue(userId, issueId);
  if (managed.issue.status === "RESOLVED") {
    throw new ValidationError(`Issue ${issueId} is already resolved`);
  }
  return managed;
};

const getReopenedStatus = async (issue: Issue) => {
  if (await handymanService.hasMessages(issue.id)) return "CONTACTED";
  return issue.diagnosis ? "DIAGNOSED" : "NEW";
};

const getIssueSummaryContent = async (
  organizationId: string,
  language: UserLanguage,
  facts: ReturnType<typeof buildIssueSummaryFacts>,
  factsFingerprint: string,
): Promise<IssueSummaryContent | null> => {
  const saved = await issueSummaryRepository.findByOrganizationIdAndLanguage(
    organizationId,
    language,
  );
  if (saved?.factsFingerprint === factsFingerprint) {
    return issueSummaryContentSchema.parse(saved.content);
  }
  const reachedLimit = await aiUsageService.takeUse(organizationId, "OTHER");
  if (reachedLimit) return null;
  let content;
  try {
    content = await issueSummaryService.summarize(
      issueSummaryInputSchema.parse({ ...facts, language }),
    );
  } catch (error) {
    logger.error({ err: error, organizationId }, "Issue summary failed");
    return null;
  }
  await issueSummaryRepository.upsert({
    organizationId,
    language,
    factsFingerprint,
    content,
  });
  return content;
};

const toRepair = (issue: ResolvedIssue) => ({
  ...issue,
  costRon: issue.costRon?.toNumber() ?? null,
});

const toRepairHistory = (issues: ReadonlyArray<ResolvedIssue>) => {
  const repairs = issues.map(toRepair);
  const currentYear = getRepairYear(new Date());
  const sumCostRon = (selected: typeof repairs) =>
    selected.reduce((total, repair) => total + (repair.costRon ?? 0), 0);
  return {
    repairs,
    totalCostRonThisYear: sumCostRon(
      repairs.filter(
        (repair) =>
          repair.resolvedAt && getRepairYear(repair.resolvedAt) === currentYear,
      ),
    ),
    totalCostRonAllTime: sumCostRon(repairs),
  };
};

const getRepairYear = (date: Date) =>
  new Intl.DateTimeFormat("en", {
    year: "numeric",
    timeZone: REPAIR_HISTORY_TIME_ZONE,
  }).format(date);

const saveIssuePhotos = (
  issue: Readonly<{ id: string; unitId: string }>,
  files: ReadonlyArray<File>,
) =>
  Promise.all(
    files.map(async (file) => {
      const id = randomUUID();
      const storagePath = `${getUnitStoragePrefix(issue.unitId)}issues/${issue.id}/${id}`;
      await bucket
        .file(storagePath)
        .save(Buffer.from(await file.arrayBuffer()), {
          contentType: file.type,
          resumable: false,
        });
      await issuePhotoRepository.create({
        id,
        issueId: issue.id,
        storagePath,
        contentType: file.type,
      });
      return {
        fileUri: `gs://${bucket.name}/${storagePath}`,
        contentType: file.type,
      };
    }),
  );

const getIssueDetails = async (issueId: string) => {
  const issue = await issueRepository.findDetailsById(issueId);
  if (!issue) throw new NotFoundError(`Issue ${issueId} not found`);
  return issue;
};

const requireUnitAppliance = async (unitId: string, applianceId: string) => {
  const appliances = await applianceService.listAppliancesByUnitId(unitId);
  if (!appliances.some((appliance) => appliance.id === applianceId)) {
    throw new NotFoundError(
      `Appliance ${applianceId} is not in unit ${unitId}`,
    );
  }
};

const diagnose = async (
  issue: IssueDetails,
  language: UserLanguage,
  isApplianceDecided: boolean,
) => {
  const reachedLimit = await aiUsageService.takeUse(
    issue.unit.organizationId,
    "DIAGNOSIS",
  );
  if (reachedLimit) return null;
  const today = new Date();
  const appliances = await applianceService.listAppliancesByUnitId(
    issue.unitId,
  );
  const { applianceId, category, ...diagnosis } =
    await issueDiagnosisService.diagnose(
      issueDiagnosisInputSchema.parse({
        description: issue.description,
        reporterRole: issue.reporterRole,
        emergencyType: issue.emergencyType,
        followUps: issue.followUps.map(({ question, answer }) => ({
          question,
          answer,
        })),
        appliances: appliances.map((appliance) => ({
          id: appliance.id,
          category: appliance.category,
          brand: appliance.brand,
          model: appliance.model,
          manufactureDate: appliance.manufactureDate,
          purchaseDate:
            appliance.purchaseDate && toIsoDate(appliance.purchaseDate),
          warrantyUntil:
            appliance.warrantyUntil && toIsoDate(appliance.warrantyUntil),
          warrantyStatus: getWarrantyStatus(appliance.warrantyUntil, today),
        })),
        confirmedApplianceId: issue.applianceId,
        language,
        today: toIsoDate(today),
        photos: issue.photos.map((photo) => ({
          fileUri: `gs://${bucket.name}/${photo.storagePath}`,
          contentType: photo.contentType,
        })),
      }),
    );
  await issueRepository.update(issue.id, {
    category,
    diagnosis,
    status: issue.status === "NEW" ? "DIAGNOSED" : issue.status,
  });
  if (!isApplianceDecided) {
    await issueRepository.replaceAppliance(
      issue.id,
      issue.applianceId,
      applianceId,
    );
  }
  return diagnosis.likelyCause;
};

const toNewIssue = (issue: IssueDetails, likelyCause: string | null) => ({
  id: issue.id,
  unitId: issue.unitId,
  organizationId: issue.unit.organizationId,
  unitName: issue.unit.name,
  description: issue.description,
  isEmergency: issue.isEmergency,
  reporterLanguage: issue.reporterLanguage,
  likelyCause,
});

const toReport = (
  issue: Issue,
  appliances: ReadonlyArray<ReportedUnitAppliance>,
) => ({
  description: issue.description,
  reporterRole: issue.reporterRole,
  reporterLanguage: issue.reporterLanguage,
  appliances: appliances.map(({ category, brand, model }) => ({
    category,
    brand,
    model,
  })),
  pickedApplianceCategory:
    appliances.find((appliance) => appliance.id === issue.applianceId)
      ?.category ?? null,
});

const suggestTips = async (
  issue: Issue,
  organizationId: string,
  appliances: ReadonlyArray<ReportedUnitAppliance>,
): Promise<IssueReportStep> => {
  const reachedLimit = await aiUsageService.getReachedLimit(
    organizationId,
    "DIAGNOSIS",
  );
  if (reachedLimit) return { step: "SENT", issueId: issue.id };
  const followUps = await issueFollowUpRepository.listByIssueId(issue.id);
  let tips;
  try {
    ({ tips } = await selfHelpTipsService.suggest(
      selfHelpTipsInputSchema.parse({
        ...toReport(issue, appliances),
        followUps: followUps.map(({ question, answer }) => ({
          question,
          answer,
        })),
      }),
    ));
  } catch (error) {
    logger.error({ err: error, issueId: issue.id }, "Self-help tips failed");
    return { step: "SENT", issueId: issue.id };
  }

  await issueRepository.update(issue.id, { selfHelpTips: tips });
  return tips.length > 0
    ? { step: "TIPS", issueId: issue.id, tips }
    : { step: "SENT", issueId: issue.id };
};

const issueService = new IssueService();
export default issueService;
