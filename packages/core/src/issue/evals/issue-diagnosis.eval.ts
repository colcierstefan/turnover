import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";

import {
  loadPriceEvalCases,
  loadTitleEvalCases,
  toDiagnosisAppliances,
} from "@turnover/core/issue/evals/issue-diagnosis.dataset";
import {
  scoreDiagnosisFields,
  scorePrices,
  scoreTitleForm,
  scoreTitles,
  summarizePriceScores,
  type PriceScore,
} from "@turnover/core/issue/evals/issue-diagnosis.evaluators";
import { loadIssueReportEvalCases } from "@turnover/core/issue/evals/issue-report.dataset";
import {
  issueDiagnosisInputSchema,
  type IssueDiagnosisInput,
} from "@turnover/core/issue/schemas/issue-diagnosis.schema";
import issueDiagnosisService from "@turnover/core/issue/services/issue-diagnosis.service";
import { langfuseSpanProcessor } from "@turnover/core/lib/langfuse";
import logger from "@turnover/core/lib/logger";
import { toIsoDate } from "@turnover/core/utils/date.utils";
import {
  fetchModelCallUsage,
  parseEvalArgs,
  selectEvalCases,
  summarizeFieldScores,
} from "@turnover/core/utils/eval.utils";

const CALL_NAME = "issue-diagnosis";

new NodeTracerProvider({ spanProcessors: [langfuseSpanProcessor] }).register();

const startedAt = new Date();
const args = parseEvalArgs(process.argv);
const reportCases = selectEvalCases(await loadIssueReportEvalCases(), args);
const priceCases = selectEvalCases(await loadPriceEvalCases(), args);

const titleCases = selectEvalCases(await loadTitleEvalCases(), args);

const fieldScores = [];
const titleScores = [];
const priceScores: PriceScore[] = [];
let callCount = 0;
try {
  for (const evalCase of reportCases) {
    const appliances = toDiagnosisAppliances(evalCase.appliances);
    const actual = await diagnose(evalCase.id, appliances, {
      description: evalCase.description,
      reporterRole: evalCase.role,
      emergencyType: Array.isArray(evalCase.expected.emergencyType)
        ? null
        : evalCase.expected.emergencyType,
      followUps: evalCase.followUps,
      confirmedApplianceId:
        appliances.find(
          ({ category }) => category === evalCase.pickedApplianceCategory,
        )?.id ?? null,
      language: evalCase.language,
    });
    if (!actual) {
      fieldScores.push({ parsed: false });
      continue;
    }
    const score = {
      ...scoreDiagnosisFields(evalCase, actual, appliances),
      ...scoreTitleForm(actual),
    };
    fieldScores.push({ parsed: true, ...score });
    logger.info(
      {
        id: evalCase.id,
        expected: evalCase.expected.diagnosis,
        appliance: appliances.find(
          (appliance) => appliance.id === actual.applianceId,
        )?.category,
        category: actual.category,
        trade: actual.trade,
        problemTitle: actual.problemTitle,
        likelyCauseTitle: actual.likelyCauseTitle,
        likelyCause: actual.likelyCause,
        nextSteps: actual.nextSteps,
      },
      Object.values(score).every(Boolean) ? "ok" : "miss",
    );
  }

  for (const evalCase of priceCases) {
    const actual = await diagnose(evalCase.id, toDiagnosisAppliances(), {
      description: evalCase.description,
      reporterRole: "MANAGER",
      emergencyType: null,
      followUps: [],
      confirmedApplianceId: null,
      language: evalCase.language,
    });
    if (!actual) continue;
    const scores = scorePrices(evalCase, actual);
    priceScores.push(...scores);
    for (const score of scores) {
      logger.info(
        score,
        score.isInside ? "inside" : `off by ${score.errorPercent ?? "-"}%`,
      );
    }
  }

  for (const evalCase of titleCases) {
    const actual = await diagnose(evalCase.id, toDiagnosisAppliances(), {
      description: evalCase.description,
      reporterRole: evalCase.role,
      emergencyType: evalCase.emergencyType,
      followUps: evalCase.followUps,
      confirmedApplianceId: null,
      language: evalCase.language,
    });
    if (!actual) {
      titleScores.push({ parsed: false });
      continue;
    }
    const { score, judgement } = await scoreTitles(evalCase, actual);
    titleScores.push({ parsed: true, ...score });
    logger.info(
      {
        id: evalCase.id,
        problemTitle: actual.problemTitle,
        likelyCauseTitle: actual.likelyCauseTitle,
        likelyCause: actual.likelyCause,
        judgement,
        missed: Object.entries(score).flatMap(([field, isCorrect]) =>
          isCorrect ? [] : [field],
        ),
      },
      Object.values(score).every(Boolean) ? "title ok" : "title miss",
    );
  }
} finally {
  await langfuseSpanProcessor.forceFlush();
}

logger.info(
  {
    cases: fieldScores.length,
    accuracy: summarizeFieldScores(fieldScores),
  },
  "issue-diagnosis field results",
);
logger.info(
  {
    cases: priceCases.length,
    all: summarizePriceScores(priceScores),
    byLine: Object.fromEntries(
      Object.entries(Object.groupBy(priceScores, (score) => score.line)).map(
        ([line, scores]) => [line, summarizePriceScores(scores ?? [])],
      ),
    ),
  },
  "issue-diagnosis price results",
);
logger.info(
  { cases: titleScores.length, accuracy: summarizeFieldScores(titleScores) },
  "issue-diagnosis title results",
);
logger.info(
  { diagnosis: await fetchModelCallUsage(CALL_NAME, startedAt, callCount) },
  "usage from Langfuse",
);

async function diagnose(
  id: string,
  appliances: ReadonlyArray<IssueDiagnosisInput["appliances"][number]>,
  report: Pick<
    IssueDiagnosisInput,
    | "description"
    | "reporterRole"
    | "emergencyType"
    | "followUps"
    | "confirmedApplianceId"
    | "language"
  >,
) {
  callCount++;
  return issueDiagnosisService
    .diagnose(
      issueDiagnosisInputSchema.parse({
        ...report,
        appliances: [...appliances],
        today: toIsoDate(new Date()),
        photos: [],
      }),
    )
    .catch((error: unknown) => {
      logger.error({ id, err: error }, "diagnosis failed");
      return null;
    });
}
