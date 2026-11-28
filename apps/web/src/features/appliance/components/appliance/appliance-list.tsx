import Link from "next/link";

import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import ApplianceCategoryIcon from "@/features/appliance/components/appliance/appliance-category-icon";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function ApplianceList({
  unitId,
  appliances,
  language,
}: Readonly<{
  unitId: string;
  appliances: ReadonlyArray<{
    id: string;
    category: ApplianceCategory;
    brand: string | null;
    model: string | null;
  }>;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language].appliance;

  if (appliances.length === 0) {
    return <p className="text-sm text-muted">{text.empty}</p>;
  }

  return (
    <ul className="grid grid-cols-2 gap-3">
      {appliances.map((appliance) => (
        <li key={appliance.id}>
          <Link
            href={`/units/${unitId}/appliances/${appliance.id}`}
            className="flex h-full flex-col gap-2.5 rounded-2xl border border-line bg-surface p-3.5"
          >
            <ApplianceCategoryIcon category={appliance.category} />
            <span className="flex min-w-0 flex-col">
              <span className="text-[15px] leading-5 font-semibold">
                {text.categories[appliance.category]}
              </span>
              <span className="text-xs break-words text-muted">
                {[appliance.brand, appliance.model].filter(Boolean).join(" ") ||
                  text.noBrandOrModel}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
