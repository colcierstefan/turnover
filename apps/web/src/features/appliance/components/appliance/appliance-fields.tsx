import type { ApplianceFields as ApplianceFieldValues } from "@turnover/core/appliance/schemas/appliance.schema";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Input from "@/components/input";
import StatusChip from "@/components/status-chip";
import ApplianceCategorySelect from "@/features/appliance/components/appliance/appliance-category-select";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

type ApplianceFieldName = keyof ApplianceFieldValues;

const TEXT_FIELDS: ReadonlyArray<{
  name: Exclude<ApplianceFieldName, "category">;
  type?: string;
  step?: string;
}> = [
  { name: "brand" },
  { name: "model" },
  { name: "serialNumber" },
  { name: "manufactureDate" },
  { name: "purchaseDate", type: "date" },
  { name: "purchasePriceRon", type: "number", step: "0.01" },
  { name: "warrantyUntil", type: "date" },
  { name: "notes" },
];

export default function ApplianceFields({
  namePrefix = "",
  values,
  extractedFields = [],
  extractedLabel = "",
  language,
}: Readonly<{
  namePrefix?: string;
  values: Record<ApplianceFieldName, string>;
  extractedFields?: ReadonlyArray<ApplianceFieldName>;
  extractedLabel?: string;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language];
  const isEmptyExtracted = (field: ApplianceFieldName) =>
    extractedFields.includes(field) && values[field] === "";
  const extractionChip = (field: ApplianceFieldName) => {
    if (!extractedFields.includes(field)) return undefined;
    return isEmptyExtracted(field) ? (
      <StatusChip tone="attention">{text.documentReview.fillIn}</StatusChip>
    ) : (
      <StatusChip tone="muted">{extractedLabel}</StatusChip>
    );
  };

  return (
    <>
      <ApplianceCategorySelect
        name={`${namePrefix}category`}
        defaultValue={values.category}
        isHighlighted={isEmptyExtracted("category")}
        aside={extractionChip("category")}
        language={language}
      />
      {TEXT_FIELDS.map((field) => (
        <Input
          key={field.name}
          label={text.appliance.fieldLabels[field.name]}
          aside={extractionChip(field.name)}
          name={`${namePrefix}${field.name}`}
          type={field.type}
          step={field.step}
          min={field.type === "number" ? "0" : undefined}
          placeholder={text.appliance.fieldPlaceholders[field.name]}
          defaultValue={values[field.name]}
          className={
            isEmptyExtracted(field.name) ? "ring-2 ring-attention" : ""
          }
        />
      ))}
    </>
  );
}
