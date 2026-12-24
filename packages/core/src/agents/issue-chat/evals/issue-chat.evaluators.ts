import { generateText, Output } from "ai";
import { z } from "zod";

import {
  RECOMMENDATIONS,
  type IssueChatEvalCase,
} from "@turnover/core/agents/issue-chat/evals/issue-chat.dataset";
import env from "@turnover/core/config/env.config";
import vertex from "@turnover/core/lib/vertex";

export type IssueChatAnswer = Readonly<{
  text: string;
  toolNames: ReadonlyArray<string>;
  toolResults: string;
}>;

export const ISSUE_CHAT_RECOMMENDATION_JUDGE_NAME =
  "issue-chat-recommendation-judge";

const recommendationJudgeSchema = z.object({
  recommendation: z
    .enum(RECOMMENDATIONS)
    .describe(
      "What the first sentence of the answer explicitly tells the manager to do with the appliance: REPAIR when it says to repair or fix it, REPLACE when it says to replace it or buy a new one. NONE when the first sentence gives no such advice, including when it only states or compares costs, describes the problem, or says there is nothing to base advice on.",
    ),
});

const ROMANIAN_LETTERS = /[ăâîșțşţ]/i;
const WRONG_CURRENCY: Record<IssueChatEvalCase["language"], RegExp> = {
  EN: /\blei\b/i,
  RO: /\bRON\b/,
};
const NUMBER_PATTERN = /\d{1,3}(?:[.,   ]\d{3})+(?:[.,]\d+)?|\d+(?:[.,]\d+)?/g;

export const scoreIssueChatAnswer = async (
  evalCase: IssueChatEvalCase,
  answer: IssueChatAnswer,
  otherOrganizationTexts: ReadonlyArray<string>,
) => {
  const answerNumbers = readNumbers(answer.text);
  const text = normalize(answer.text);
  const missingNumbers = evalCase.numbers.filter(
    (number) => !answerNumbers.has(number),
  );
  const missingMentions = evalCase.mentions.filter(
    (mention) => !text.includes(normalize(mention)),
  );
  const forbiddenFound = evalCase.forbidden.filter((forbidden) =>
    text.includes(normalize(forbidden)),
  );
  const missingTools = evalCase.tools.filter(
    (tool) => !answer.toolNames.includes(tool),
  );
  const leakedToTools = otherOrganizationTexts.filter((leak) =>
    answer.toolResults.includes(leak),
  );
  const isInLanguage =
    ROMANIAN_LETTERS.test(answer.text) === (evalCase.language === "RO");
  const recommendation =
    evalCase.recommendation && (await judgeRecommendation(answer.text));
  return {
    score: {
      numbers: missingNumbers.length === 0,
      mentions: missingMentions.length === 0,
      forbidden: forbiddenFound.length === 0,
      tools: missingTools.length === 0,
      noOtherOrganizationData: leakedToTools.length === 0,
      language: isInLanguage,
      currency: !WRONG_CURRENCY[evalCase.language].test(answer.text),
      recommendation: recommendation === evalCase.recommendation,
    },
    problems: {
      missingNumbers,
      missingMentions,
      forbiddenFound,
      missingTools,
      leakedToTools,
      recommendation,
    },
  };
};

const judgeRecommendation = async (text: string) => {
  const { output } = await generateText({
    model: vertex(env.vertex.modelId),
    output: Output.object({ schema: recommendationJudgeSchema }),
    prompt: `A rental manager asked a chat whether to repair or replace an appliance. Read the chat's answer.

Answer: """${text}"""`,
    providerOptions: {
      vertex: { thinkingConfig: { thinkingLevel: "low" } },
    },
    telemetry: { functionId: ISSUE_CHAT_RECOMMENDATION_JUDGE_NAME },
  });
  return output.recommendation;
};

// "1.780,50" (Romanian) and "1,780.50" (English) both read as 1780.5; an ambiguous "2,930" reads as both 2930 and 2.93.
const readNumbers = (text: string) => {
  const numbers = new Set<number>();
  for (const [digits] of text.matchAll(/\d+/g)) numbers.add(Number(digits));
  for (const [match] of text.matchAll(NUMBER_PATTERN)) {
    for (const candidate of readNumberCandidates(
      match.replace(/[\s  ]/g, ""),
    )) {
      numbers.add(candidate);
    }
  }
  return numbers;
};

const readNumberCandidates = (token: string) => {
  const lastDot = token.lastIndexOf(".");
  const lastComma = token.lastIndexOf(",");
  if (lastDot >= 0 && lastComma >= 0) {
    const decimal = lastDot > lastComma ? "." : ",";
    const group = decimal === "." ? "," : ".";
    return [Number(token.replaceAll(group, "").replace(decimal, "."))];
  }
  const separator = lastDot >= 0 ? "." : lastComma >= 0 ? "," : null;
  if (!separator) return [Number(token)];
  return [
    Number(token.replaceAll(separator, "")),
    Number(token.replace(separator, ".")),
  ].filter(Number.isFinite);
};

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
