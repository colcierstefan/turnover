import { z } from "zod";

import {
  MANAGER_ISSUE_RESOLUTIONS,
  MAX_FOLLOW_UP_QUESTIONS,
  MAX_REPORT_PHOTO_BYTES,
  MAX_REPORT_PHOTOS,
  REPAIR_COST_GROUPINGS,
  REPORT_PHOTO_CONTENT_TYPES,
  VISIT_TIME_ZONE,
} from "@turnover/core/issue/constants/issue.constants";
import { toZonedIsoDate } from "@turnover/core/utils/date.utils";
import {
  ApplianceCategory,
  IssueStatus,
  ReporterLanguage,
} from "@turnover/db/enums";

const reportPhotoSchema = z
  .instanceof(File)
  .refine((file) => file.size <= MAX_REPORT_PHOTO_BYTES)
  .refine((file) =>
    (REPORT_PHOTO_CONTENT_TYPES as ReadonlyArray<string>).includes(file.type),
  );

export const reporterLanguageSchema = z.enum(ReporterLanguage);

const reportTokenSchema = z.string().min(1);

const reportedCategorySchema = z
  .union([z.enum(ApplianceCategory), z.literal("")])
  .default("")
  .transform((category) => category || null);

export const submitIssueReportInputSchema = z.object({
  reportToken: reportTokenSchema,
  reporterRole: z.enum(["GUEST", "CLEANER"]),
  reporterName: z
    .string()
    .trim()
    .max(100)
    .transform((name) => name || null),
  reporterLanguage: reporterLanguageSchema,
  applianceCategory: reportedCategorySchema,
  description: z.string().trim().min(1).max(2000),
  photos: z.array(reportPhotoSchema).max(MAX_REPORT_PHOTOS),
});
export type SubmitIssueReportInput = z.infer<
  typeof submitIssueReportInputSchema
>;

export const answerIssueFollowUpsInputSchema = z.object({
  reportToken: reportTokenSchema,
  issueId: z.uuid(),
  applianceCategory: reportedCategorySchema,
  answers: z
    .array(
      z.object({
        followUpId: z.uuid(),
        answer: z.string().trim().max(1000),
      }),
    )
    .min(1)
    .max(MAX_FOLLOW_UP_QUESTIONS),
});
export type AnswerIssueFollowUpsInput = z.infer<
  typeof answerIssueFollowUpsInputSchema
>;

export const reportedIssueInputSchema = z.object({
  reportToken: reportTokenSchema,
  issueId: z.uuid(),
});
export type ReportedIssueInput = z.infer<typeof reportedIssueInputSchema>;

export const markIssueStillBrokenInputSchema = reportedIssueInputSchema.extend({
  applianceCategory: reportedCategorySchema,
});

export const reportIssueAsManagerInputSchema = z.object({
  unitId: z.uuid(),
  description: z.string().trim().min(1).max(2000),
  applianceId: z
    .union([z.uuid(), z.literal("")])
    .transform((applianceId) => applianceId || null),
  photos: z.array(reportPhotoSchema).max(MAX_REPORT_PHOTOS),
});
export type ReportIssueAsManagerInput = z.infer<
  typeof reportIssueAsManagerInputSchema
>;

export const issueIdInputSchema = z.object({ issueId: z.uuid() });

export const changeIssueApplianceInputSchema = z.object({
  issueId: z.uuid(),
  applianceId: z.uuid().nullable(),
});
export type ChangeIssueApplianceInput = z.infer<
  typeof changeIssueApplianceInputSchema
>;

export const scheduleIssueVisitInputSchema = z.object({
  issueId: z.uuid(),
  scheduledFor: z.iso
    .date()
    .refine((date) => date >= toZonedIsoDate(new Date(), VISIT_TIME_ZONE)),
  scheduledTime: z
    .union([z.literal(""), z.iso.time({ precision: -1 })])
    .transform((time) => time || null),
});
export type ScheduleIssueVisitInput = z.infer<
  typeof scheduleIssueVisitInputSchema
>;

export const closeIssueInputSchema = z.object({
  issueId: z.uuid(),
  resolution: z.enum(MANAGER_ISSUE_RESOLUTIONS),
  costRon: z
    .string()
    .trim()
    .transform((value) => (value === "" ? null : Number(value)))
    .pipe(z.number().nonnegative().max(1_000_000).nullable()),
  costNote: z
    .string()
    .trim()
    .max(1000)
    .transform((note) => note || null),
  resolvedByHandymanId: z
    .union([z.uuid(), z.literal("")])
    .transform((handymanId) => handymanId || null),
  retireAppliance: z.stringbool().default(false),
});
export type CloseIssueInput = z.infer<typeof closeIssueInputSchema>;

export const issueListFiltersSchema = z.object({
  unitId: z.string().min(1).optional(),
  applianceId: z.string().min(1).optional(),
  resolvedByHandymanId: z.string().min(1).optional(),
  statuses: z.array(z.enum(IssueStatus)).min(1).optional(),
  isOpen: z.boolean().optional(),
  createdFrom: z.iso.date().optional(),
  createdTo: z.iso.date().optional(),
  resolvedFrom: z.iso.date().optional(),
  resolvedTo: z.iso.date().optional(),
  openLongerThanDays: z.number().int().min(0).optional(),
});
export type IssueListFilters = z.infer<typeof issueListFiltersSchema>;

export const repairCostFiltersSchema = issueListFiltersSchema
  .pick({
    unitId: true,
    applianceId: true,
    resolvedByHandymanId: true,
    resolvedFrom: true,
    resolvedTo: true,
  })
  .extend({ groupBy: z.enum(REPAIR_COST_GROUPINGS).optional() });
export type RepairCostFilters = z.infer<typeof repairCostFiltersSchema>;
