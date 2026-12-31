import { readFile } from "node:fs/promises";
import { z } from "zod";

import { EVAL_UNIT_APPLIANCES } from "@turnover/core/issue/evals/issue-report.dataset";
import type { DiagnosisAppliance } from "@turnover/core/issue/schemas/issue-diagnosis.schema";
import type { UnitAppliance } from "@turnover/core/issue/schemas/report-triage.schema";
import {
  EmergencyType,
  ReporterLanguage,
  ReporterRole,
} from "@turnover/db/enums";

const PRICE_FIXTURES_PATH =
  "src/issue/evals/issue-diagnosis-prices.fixtures.json";
const TITLE_FIXTURES_PATH =
  "src/issue/evals/issue-diagnosis-titles.fixtures.json";

export const toDiagnosisAppliances = (
  appliances: ReadonlyArray<UnitAppliance> = EVAL_UNIT_APPLIANCES,
): ReadonlyArray<DiagnosisAppliance> =>
  appliances.map((appliance, index) => ({
    ...appliance,
    id: `appliance-${index + 1}`,
    manufactureDate: null,
    purchaseDate: null,
    warrantyUntil: null,
    warrantyStatus: "UNKNOWN",
  }));

const realPriceSchema = z.object({
  minRon: z.number(),
  maxRon: z.number(),
  source: z.string(),
  url: z.url(),
  checkedOn: z.iso.date(),
});

export const PRICE_LINES = [
  "partRon",
  "labourRon",
  "repairTotalRon",
  "newApplianceRon",
] as const;
export type PriceLine = (typeof PRICE_LINES)[number];

const priceEvalCaseSchema = z.object({
  id: z.string(),
  language: z.enum(ReporterLanguage),
  description: z.string(),
  prices: z.partialRecord(z.enum(PRICE_LINES), realPriceSchema),
});
export type PriceEvalCase = z.infer<typeof priceEvalCaseSchema>;

export const loadPriceEvalCases = async () =>
  z
    .object({ cases: z.array(priceEvalCaseSchema) })
    .parse(JSON.parse(await readFile(PRICE_FIXTURES_PATH, "utf8"))).cases;

const titleEvalCaseSchema = z.object({
  id: z.string(),
  language: z.enum(ReporterLanguage),
  role: z.enum(ReporterRole),
  description: z.string(),
  emergencyType: z.enum(EmergencyType).nullable(),
  followUps: z.array(z.object({ question: z.string(), answer: z.string() })),
  problemMentions: z.array(z.array(z.string()).min(1)),
  problemNeverMentions: z.array(z.string()),
});
export type TitleEvalCase = z.infer<typeof titleEvalCaseSchema>;

export const loadTitleEvalCases = async () =>
  z
    .object({ cases: z.array(titleEvalCaseSchema) })
    .parse(JSON.parse(await readFile(TITLE_FIXTURES_PATH, "utf8"))).cases;
