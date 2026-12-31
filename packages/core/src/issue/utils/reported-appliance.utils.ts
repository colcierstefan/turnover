import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";

type ReportableAppliance = Readonly<{ category: ApplianceCategory }>;

// "Something else" on the report page already covers an appliance filed under "Other".
export const listReportableCategories = (
  activeAppliances: ReadonlyArray<ReportableAppliance>,
) => [
  ...new Set(
    activeAppliances
      .map((appliance) => appliance.category)
      .filter((category) => category !== "OTHER"),
  ),
];

export const findReportedAppliance = <Appliance extends ReportableAppliance>(
  activeAppliances: ReadonlyArray<Appliance>,
  category: ApplianceCategory | null,
) => {
  const matching = activeAppliances.filter(
    (appliance) => appliance.category === category,
  );
  return matching.length === 1 ? matching[0] : null;
};
