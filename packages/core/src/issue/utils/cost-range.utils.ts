import type { CostRange } from "@turnover/core/issue/schemas/issue-diagnosis.schema";

export const sumCostRanges = (
  ranges: ReadonlyArray<CostRange | null>,
): CostRange | null => {
  const present = ranges.filter((range) => range !== null);
  if (present.length === 0) return null;
  return {
    minRon: present.reduce((total, range) => total + range.minRon, 0),
    maxRon: present.reduce((total, range) => total + range.maxRon, 0),
  };
};
