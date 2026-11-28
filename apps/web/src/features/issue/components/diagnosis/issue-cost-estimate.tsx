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
      colorClass: "bg-accent-soft",
    },
  ].flatMap(({ range, ...row }) => (range ? [{ ...row, range }] : []));
  const repairTotal =
    repairRows.length > 0
      ? {
          minRon: repairRows.reduce(
            (total, { range }) => total + range.minRon,
            0,
          ),
          maxRon: repairRows.reduce(
            (total, { range }) => total + range.maxRon,
            0,
          ),
        }
      : null;

  if (!repairTotal && !newApplianceCostRon) return null;

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-xs font-semibold tracking-wider text-muted uppercase">
          {text.estimateTitle}
        </h2>
        {repairTotal && (
          <p className="text-[26px] leading-[30px] font-bold tabular-nums">
            {formatRange(repairTotal)}
          </p>
        )}
      </div>
      {repairTotal && (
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
          <dl className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-[13px] text-foreground-soft tabular-nums">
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
          className={`flex justify-between gap-4 text-[13px] text-muted tabular-nums ${repairTotal ? "border-t border-line pt-2.5" : ""}`}
        >
          <dt>{text.newApplianceCost}</dt>
          <dd className="text-right font-semibold text-foreground">
            {formatRange(newApplianceCostRon)}
          </dd>
        </dl>
      )}
      <p className="text-xs text-muted">{text.estimateIntro}</p>
    </section>
  );
}
