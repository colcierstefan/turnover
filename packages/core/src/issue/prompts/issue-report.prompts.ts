import type { ReportTriageInput } from "@turnover/core/issue/schemas/report-triage.schema";
import type { ReporterLanguage } from "@turnover/db/enums";

export const READER_LANGUAGE_INSTRUCTIONS: Record<ReporterLanguage, string> = {
  EN: "English",
  RO: 'Romanian, addressing the reader informally with "tu" ("Verifică", "Poți încerca"), the way the rest of the app speaks, never formally ("Verificați", "dumneavoastră")',
};

export const formatReportContext = (
  input: Pick<ReportTriageInput, "description" | "reporterRole" | "appliances">,
) => `Reporter: ${input.reporterRole.toLowerCase()}
Description: """${input.description}"""
Appliances in this apartment: ${
  input.appliances.length === 0
    ? "not listed"
    : input.appliances
        .map((appliance) =>
          [appliance.category, appliance.brand, appliance.model]
            .filter(Boolean)
            .join(" "),
        )
        .join("; ")
}`;
