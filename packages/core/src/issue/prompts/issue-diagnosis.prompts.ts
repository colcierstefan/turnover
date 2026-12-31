import { READER_LANGUAGE_INSTRUCTIONS } from "@turnover/core/issue/prompts/issue-report.prompts";
import type {
  DiagnosisAppliance,
  IssueDiagnosisInput,
} from "@turnover/core/issue/schemas/issue-diagnosis.schema";

export const buildIssueDiagnosisPrompt = (
  input: Omit<IssueDiagnosisInput, "photos">,
) =>
  `You help the manager of a short-term rental property in Romania (a studio, an apartment or a house) decide what to do about a reported problem. Photos the reporter attached, if any, come before this text.

Reported by: ${input.reporterRole.toLowerCase()}
Description: """${input.description}"""${
    input.emergencyType
      ? `\nThe reporter was shown emergency instructions for: ${input.emergencyType}`
      : ""
  }${formatFollowUps(input.followUps)}

Appliances in this property:
${
  input.appliances.length === 0
    ? "none listed"
    : input.appliances.map(formatAppliance).join("\n")
}${
    input.confirmedApplianceId
      ? `\nThe reporter or the manager linked this issue to appliance ${input.confirmedApplianceId}. Diagnose that appliance. Only when the report is clearly about something else, diagnose that instead and do not mention the linked appliance.`
      : ""
  }

Today is ${input.today}.

Diagnose the problem:
- applianceId: the appliance above the issue is about, or null when it is about none of them (plumbing, electrics, doors, furniture, or an appliance that is not listed). Match by what the appliance is and does, not by where it stands: a socket, wire or pipe next to an appliance is not that appliance. A gas smell comes from something that burns gas: match it only to a hob, or to an oven or water heater whose brand and model you know run on gas. A cooker or stove ("aragaz") that is not listed is not the listed oven; then applianceId is null.
- category, likelyCause and trade as the schema describes. Choose the most likely cause; do not list every possibility.
- problemTitle and likelyCauseTitle: two headlines the manager reads at a glance, as the schema describes.
- nextSteps: what the manager does next. When the appliance is under warranty, the first step is to ask the seller or the brand's authorised service for a warranty repair instead of paying a handyman. When the warranty ended or is unknown, do not mention it. For an emergency, the first step is making the property safe.

Estimate the costs as a Romanian customer would pay them today, in RON including VAT:
- partCostRon: the part alone from a Romanian shop or spare-parts site, original or a good compatible part.
- labourCostRon: what a Romanian handyman or service charges for this job, including the call-out. Null when the manager can fit the part without tools or skill.
- newApplianceCostRon: a comparable new appliance of the same kind, class and size, without installation, except an air conditioner, which includes a standard installation. Give it whenever applianceId is one of the appliances above, even when a repair is the better choice, so the manager can compare. Null when applianceId is null, also for an emergency such as a gas smell or a water leak.
- Every range is realistic and narrow: the maximum is at most about one and a half times the minimum.
- Estimate the costs as if paid even when the appliance is under warranty.

Write likelyCause, problemTitle, likelyCauseTitle and nextSteps in ${READER_LANGUAGE_INSTRUCTIONS[input.language]}. Do not name shops or give links. The property can be a house: write "the property" ("proprietatea" in Romanian), never "the apartment" ("apartamentul"), unless the report says it is one.`;

const formatFollowUps = (followUps: IssueDiagnosisInput["followUps"]) =>
  followUps.length === 0
    ? ""
    : `\nFollow-up questions and the reporter's answers:\n${followUps
        .map(
          ({ question, answer }) =>
            `- Q: ${question}\n  A: ${answer || "(no answer)"}`,
        )
        .join("\n")}`;

const formatAppliance = (appliance: DiagnosisAppliance) =>
  `- id ${appliance.id}: ${[
    [appliance.category, appliance.brand, appliance.model]
      .filter(Boolean)
      .join(" "),
    appliance.manufactureDate && `manufactured ${appliance.manufactureDate}`,
    appliance.purchaseDate && `bought ${appliance.purchaseDate}`,
    formatWarranty(appliance),
  ]
    .filter(Boolean)
    .join(", ")}`;

const formatWarranty = (appliance: DiagnosisAppliance) => {
  switch (appliance.warrantyStatus) {
    case "UNDER_WARRANTY":
      return `under warranty until ${appliance.warrantyUntil}`;
    case "EXPIRED":
      return `warranty ended ${appliance.warrantyUntil}`;
    case "UNKNOWN":
      return "warranty unknown";
  }
};
