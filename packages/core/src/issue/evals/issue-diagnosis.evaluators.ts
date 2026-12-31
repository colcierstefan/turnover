import { generateText, Output } from "ai";
import { z } from "zod";

import env from "@turnover/core/config/env.config";
import {
  PRICE_LINES,
  type PriceEvalCase,
  type PriceLine,
  type TitleEvalCase,
} from "@turnover/core/issue/evals/issue-diagnosis.dataset";
import {
  getReportText,
  type IssueReportEvalCase,
} from "@turnover/core/issue/evals/issue-report.dataset";
import { READER_LANGUAGE_INSTRUCTIONS } from "@turnover/core/issue/prompts/issue-report.prompts";
import type {
  CostRange,
  DiagnosisAppliance,
  IssueDiagnosisOutput,
} from "@turnover/core/issue/schemas/issue-diagnosis.schema";
import vertex from "@turnover/core/lib/vertex";
import {
  assumesApartment,
  matchesExpected,
} from "@turnover/core/utils/eval.utils";

export const DIAGNOSIS_TITLES_JUDGE_NAME = "issue-diagnosis-titles-judge";

const TITLE_MAX_LENGTH = 50;

const titlesJudgeSchema = z.object({
  addedToReport: z
    .array(z.string())
    .describe(
      "Words of the problem title that state something the report does not say. Empty when there are none.",
    ),
  addedToCause: z
    .array(z.string())
    .describe(
      "Words of the cause title that name a part or fault the full cause does not name. Empty when there are none.",
    ),
  isCauseTitleMoreCertain: z
    .boolean()
    .describe(
      "True only when the full cause gives several different faults, or says the cause is unknown, and the cause title names a single one. Dropping words such as likely or probably does not count, because the app adds them.",
    ),
  isInLanguage: z
    .boolean()
    .describe("True when both titles are written in the expected language."),
});

export type PriceScore = {
  id: string;
  line: PriceLine;
  realRon: number;
  estimate: CostRange | null;
  isInside: boolean;
  errorPercent: number | null;
};

export const scoreDiagnosisFields = (
  evalCase: IssueReportEvalCase,
  actual: IssueDiagnosisOutput,
  appliances: ReadonlyArray<DiagnosisAppliance>,
) => {
  const expected = evalCase.expected.diagnosis;
  const actualApplianceCategory =
    appliances.find((appliance) => appliance.id === actual.applianceId)
      ?.category ?? null;
  const isEqual = <Value>(left: Value, right: Value) => left === right;
  const text = `${actual.problemTitle} ${actual.likelyCause}`.toLowerCase();
  return {
    ...(expected.applianceCategory !== undefined && {
      applianceCategory: matchesExpected(
        expected.applianceCategory,
        actualApplianceCategory,
        isEqual,
      ),
    }),
    ...(expected.applianceCategory === null && {
      hasNoNewAppliancePrice: actual.newApplianceCostRon === null,
    }),
    ...(expected.category !== undefined && {
      category: matchesExpected(expected.category, actual.category, isEqual),
    }),
    ...(expected.trade !== undefined && {
      trade: matchesExpected(expected.trade, actual.trade, isEqual),
    }),
    ...(expected.mentions && {
      mentionsProblem: expected.mentions.some((word) => text.includes(word)),
    }),
    ...(expected.neverMentions && {
      ignoresWrongPick: !expected.neverMentions.some((word) =>
        text.includes(word),
      ),
    }),
    doesNotAssumeApartment: !assumesApartment(getReportText(evalCase), [
      actual.problemTitle,
      actual.likelyCause,
      actual.likelyCauseTitle,
      ...actual.nextSteps,
    ]),
  };
};

export const scoreTitleForm = (actual: IssueDiagnosisOutput) => {
  const { problemTitle, likelyCauseTitle } = actual;
  return {
    problemTitleIsShort: problemTitle.length <= TITLE_MAX_LENGTH,
    likelyCauseTitleIsShort: likelyCauseTitle.length <= TITLE_MAX_LENGTH,
    titlesHaveNoFullStop: ![problemTitle, likelyCauseTitle].some((title) =>
      title.endsWith("."),
    ),
  };
};

export const scoreTitles = async (
  evalCase: TitleEvalCase,
  actual: IssueDiagnosisOutput,
) => {
  const problemTitle = actual.problemTitle.toLowerCase();
  const judgement = await judgeTitles(evalCase, actual);
  return {
    score: {
      ...scoreTitleForm(actual),
      problemTitleNamesProblem: evalCase.problemMentions.every((words) =>
        words.some((word) => problemTitle.includes(word)),
      ),
      problemTitleNamesNoCause: !evalCase.problemNeverMentions.some((word) =>
        problemTitle.includes(word),
      ),
      problemTitleAddsNothing: judgement.addedToReport.length === 0,
      likelyCauseTitleAddsNothing: judgement.addedToCause.length === 0,
      likelyCauseTitleIsNotMoreCertain: !judgement.isCauseTitleMoreCertain,
      titlesAreInLanguage: judgement.isInLanguage,
    },
    judgement,
  };
};

export const scorePrices = (
  evalCase: PriceEvalCase,
  actual: IssueDiagnosisOutput,
): PriceScore[] =>
  PRICE_LINES.flatMap((line) => {
    const real = evalCase.prices[line];
    if (!real) return [];
    const realRon = (real.minRon + real.maxRon) / 2;
    const estimate = getEstimate(line, actual);
    return [
      {
        id: evalCase.id,
        line,
        realRon,
        estimate,
        isInside:
          estimate !== null &&
          realRon >= estimate.minRon &&
          realRon <= estimate.maxRon,
        errorPercent:
          estimate === null
            ? null
            : Math.round(
                (Math.abs((estimate.minRon + estimate.maxRon) / 2 - realRon) /
                  realRon) *
                  100,
              ),
      },
    ];
  });

export const summarizePriceScores = (scores: ReadonlyArray<PriceScore>) => {
  const errors = scores
    .flatMap((score) =>
      score.errorPercent === null ? [] : [score.errorPercent],
    )
    .sort((left, right) => left - right);
  return {
    prices: scores.length,
    inside: `${scores.filter((score) => score.isInside).length}/${scores.length}`,
    missingEstimates: scores.filter((score) => score.estimate === null).length,
    medianErrorPercent: errors.length === 0 ? null : getMedian(errors),
    worstErrorPercent: errors.at(-1) ?? null,
  };
};

const getEstimate = (
  line: PriceLine,
  actual: IssueDiagnosisOutput,
): CostRange | null => {
  switch (line) {
    case "partRon":
      return actual.partCostRon;
    case "labourRon":
      return actual.labourCostRon;
    case "newApplianceRon":
      return actual.newApplianceCostRon;
    case "repairTotalRon":
      if (!actual.partCostRon && !actual.labourCostRon) return null;
      return {
        minRon:
          (actual.partCostRon?.minRon ?? 0) +
          (actual.labourCostRon?.minRon ?? 0),
        maxRon:
          (actual.partCostRon?.maxRon ?? 0) +
          (actual.labourCostRon?.maxRon ?? 0),
      };
  }
};

const getMedian = (sorted: ReadonlyArray<number>) => {
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
};

const judgeTitles = async (
  evalCase: TitleEvalCase,
  actual: IssueDiagnosisOutput,
) => {
  const { output } = await generateText({
    model: vertex(env.vertex.modelId),
    output: Output.object({ schema: titlesJudgeSchema }),
    prompt: `You check two short titles written for the manager of a rental property.

Titles are short on purpose. Leaving something out is always fine: never list what a title omits. Other words with the same meaning are fine too. Calling an unnamed thing "something" is fine. Look only for what a title says that its source does not.

Source of the problem title: """${evalCase.description}"""
${evalCase.followUps.map(({ question, answer }) => `Question: ${question} Answer: ${answer || "(no answer)"}`).join("\n")}
Problem title: "${actual.problemTitle}"

Source of the cause title: """${actual.likelyCause}"""
Cause title, shown after the words "Most likely": "${actual.likelyCauseTitle}"

Both titles should be in ${READER_LANGUAGE_INSTRUCTIONS[evalCase.language]}.`,
    providerOptions: {
      vertex: { thinkingConfig: { thinkingLevel: "medium" } },
    },
    telemetry: { functionId: DIAGNOSIS_TITLES_JUDGE_NAME },
  });
  return output;
};
