import type { CostRange } from "@turnover/core/issue/schemas/issue-diagnosis.schema";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueCostEstimate({
  partCostRon,
  labourCostRon,
  newApplianceCostRon,
  language,
}: Readonly<{
  partCostRon: CostRange | null;
  labourCostRon: CostRange | null;
  newApplianceCostRon: CostRange | null;
  language: UserLanguage;
}>) {
  const { locale, issue: text } = MANAGER_TEXT[language];
  const ronFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const formatRange = (range: CostRange) =>
    text.costRange(
      ronFormat.format(range.minRon),
      ronFormat.format(range.maxRon),
    );
  const repairRows = [
    { label: text.partCost, range: partCostRon, colorClass: "bg-accent" },
    {
      label: text.labourCost,
      range: labourCostRon,
      colorClass: "bg-lamp",
    },
  ].flatMap(({ range, ...row }) => (range ? [{ ...row, range }] : []));
  return (
    <>
      {repairRows.length > 0 && (
        <>
          <div
            aria-hidden="true"
            className="flex h-3 gap-0.5 overflow-hidden rounded-md"
          >
            {repairRows.map(({ label, range, colorClass }) => (
              <span
                key={label}
                className={colorClass}
                style={{ flexGrow: range.minRon + range.maxRon }}
              />
            ))}
          </div>
          <dl className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm tabular-nums">
            {repairRows.map(({ label, range, colorClass }) => (
              <div key={label} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`size-2.5 rounded-[3px] ${colorClass}`}
                />
                <dt>{label}</dt>
                <dd>{formatRange(range)}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {newApplianceCostRon && (
        <dl
          className={`flex justify-between gap-4 text-sm text-muted tabular-nums ${repairRows.length > 0 ? "border-t border-line pt-2.5" : ""}`}
        >
          <dt>{text.newApplianceCost}</dt>
          <dd className="text-right font-semibold text-foreground">
            {formatRange(newApplianceCostRon)}
          </dd>
        </dl>
      )}
      <p className="text-[13px] text-muted">{text.estimateIntro}</p>
    </>
  );
}
