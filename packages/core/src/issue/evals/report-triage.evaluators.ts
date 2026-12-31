import { generateText, Output } from "ai";
import { z } from "zod";

import env from "@turnover/core/config/env.config";
import {
  getReportText,
  type IssueReportEvalCase,
} from "@turnover/core/issue/evals/issue-report.dataset";
import { READER_LANGUAGE_INSTRUCTIONS } from "@turnover/core/issue/prompts/issue-report.prompts";
import type { ReportTriageOutput } from "@turnover/core/issue/schemas/report-triage.schema";
import vertex from "@turnover/core/lib/vertex";
import {
  assumesApartment,
  matchesExpected,
} from "@turnover/core/utils/eval.utils";

export const REPORT_TRIAGE_JUDGE_NAME = "report-triage-judge";

const questionsJudgeSchema = z.object({
  isInLanguage: z
    .boolean()
    .describe("True when every question is written in the expected language."),
  asksWhichAppliance: z
    .boolean()
    .describe(
      'True only when a question asks the guest to say which appliance it is, such as "Which appliance is it?". A question about an appliance it already names is false.',
    ),
});

export const scoreReportTriage = async (
  evalCase: IssueReportEvalCase,
  actual: ReportTriageOutput,
) => {
  const judgement =
    actual.questions.length === 0
      ? { isInLanguage: true, asksWhichAppliance: false }
      : await judgeQuestions(actual.questions, evalCase.language);
  return {
    emergencyType: matchesExpected(
      evalCase.expected.emergencyType,
      actual.emergencyType,
      (left, right) => left === right,
    ),
    questionsInLanguage: judgement.isInLanguage,
    ...(evalCase.pickedApplianceCategory && {
      questionsAcceptPick: !judgement.asksWhichAppliance,
    }),
    doesNotAssumeApartment: !assumesApartment(
      getReportText(evalCase),
      actual.questions,
    ),
  };
};

const judgeQuestions = async (
  questions: ReadonlyArray<string>,
  language: IssueReportEvalCase["language"],
) => {
  const { output } = await generateText({
    model: vertex(env.vertex.modelId),
    output: Output.object({ schema: questionsJudgeSchema }),
    prompt: `A guest reported a problem in a rental property and is asked these questions. Expected language: ${READER_LANGUAGE_INSTRUCTIONS[language]}.\n\n${questions.map((question) => `- ${question}`).join("\n")}`,
    providerOptions: {
      vertex: { thinkingConfig: { thinkingLevel: "minimal" } },
    },
    telemetry: { functionId: REPORT_TRIAGE_JUDGE_NAME },
  });
  return output;
};
