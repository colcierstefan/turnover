import type { StoredIssueDiagnosis } from "@turnover/core/issue/schemas/issue-diagnosis.schema";
import { sumCostRanges } from "@turnover/core/issue/utils/cost-range.utils";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssuePriceRange({
  diagnosis,
  language,
}: Readonly<{ diagnosis: StoredIssueDiagnosis; language: UserLanguage }>) {
  const { locale, issue: text } = MANAGER_TEXT[language];
  const ronFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const formatRange = (range: { minRon: number; maxRon: number }) =>
    text.costRange(
      ronFormat.format(range.minRon),
      ronFormat.format(range.maxRon),
    );
  const { newApplianceCostRon } = diagnosis;
  const repairCostRon = sumCostRanges([
    diagnosis.partCostRon,
    diagnosis.labourCostRon,
  ]);
  const mainRange = repairCostRon ?? newApplianceCostRon;

  if (!mainRange) return null;

  return (
    <div className="flex flex-col gap-1">
      <p className="text-[31px] leading-[1.1] font-semibold tracking-[-0.03em] tabular-nums first-letter:uppercase">
        {formatRange(mainRange)}
      </p>
      <p className="text-[15px] text-muted">
        {repairCostRon
          ? [
              text.estimatedRepair,
              newApplianceCostRon &&
                text.similarNew(formatRange(newApplianceCostRon)),
            ]
              .filter(Boolean)
              .join(" ")
          : text.newApplianceCost}
      </p>
    </div>
  );
}
