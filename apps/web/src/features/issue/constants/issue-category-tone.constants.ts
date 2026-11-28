import type { IssueCategory } from "@turnover/core/issue/constants/issue.constants";

export const ISSUE_CATEGORY_TONES = {
  SELF_FIX: "accent",
  PART: "neutral",
  REPAIR: "attention",
  REPLACE: "attention",
} as const satisfies Record<IssueCategory, string>;
