import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import type { UnitStatus } from "@turnover/core/unit/utils/unit-status.utils";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import UnitCard from "@/features/unit/components/unit/unit-card";

export default function UnitList({
  units,
  appliances,
  language,
}: Readonly<{
  units: ReadonlyArray<{
    id: string;
    name: string;
    address: string;
    status: UnitStatus;
  }>;
  appliances: ReadonlyArray<{
    id: string;
    unitId: string;
    category: ApplianceCategory;
    hasProblem: boolean;
  }>;
  language: UserLanguage;
}>) {
  return (
    <ul className="flex flex-col gap-2.5">
      {units.map((unit, index) => (
        <li key={unit.id}>
          <UnitCard
            unit={unit}
            appliances={appliances.filter(({ unitId }) => unitId === unit.id)}
            isFirst={index === 0}
            language={language}
          />
        </li>
      ))}
    </ul>
  );
}
