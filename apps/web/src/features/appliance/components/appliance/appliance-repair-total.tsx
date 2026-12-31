import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function ApplianceRepairTotal({
  repairCostRon,
  purchasePriceRon,
  purchaseDate,
  language,
}: Readonly<{
  repairCostRon: number;
  purchasePriceRon: number | null;
  purchaseDate: Date | null;
  language: UserLanguage;
}>) {
  const { locale, appliance: text, repair } = MANAGER_TEXT[language];
  const ronFormat = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    trailingZeroDisplay: "stripIfInteger",
  });
  const monthFormat = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-[31px] leading-[1.1] font-semibold tracking-[-0.03em]">
        {text.repairsTotal(repair.amountRon(ronFormat.format(repairCostRon)))}
      </h2>
      {purchasePriceRon !== null && purchasePriceRon > 0 && (
        <div aria-hidden="true" className="h-2 rounded-full bg-accent-tint">
          <div
            className="h-full rounded-full bg-lamp"
            style={{
              width: `${Math.min(100, (repairCostRon / purchasePriceRon) * 100)}%`,
            }}
          />
        </div>
      )}
      <p className="text-[15px] text-muted">
        {purchasePriceRon === null
          ? text.purchasePriceUnknown
          : text.purchasePrice(
              repair.amountRon(ronFormat.format(purchasePriceRon)),
              purchaseDate && monthFormat.format(purchaseDate),
            )}
      </p>
    </section>
  );
}
