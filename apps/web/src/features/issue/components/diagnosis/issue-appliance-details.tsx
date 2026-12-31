import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import type { WarrantyStatus } from "@turnover/core/issue/constants/issue.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import IssueApplianceSelect from "@/features/issue/components/diagnosis/issue-appliance-select";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

type Appliance = Readonly<{
  id: string;
  category: ApplianceCategory;
  brand: string | null;
  model: string | null;
}>;

export default function IssueApplianceDetails({
  issue,
  appliances,
  isResolved,
  language,
}: Readonly<{
  issue: Readonly<{
    id: string;
    appliance:
      | (Appliance &
          Readonly<{
            warrantyUntil: Date | null;
            warrantyStatus: WarrantyStatus;
          }>)
      | null;
  }>;
  appliances: ReadonlyArray<Appliance>;
  isResolved: boolean;
  language: UserLanguage;
}>) {
  const {
    locale,
    issue: text,
    appliance: applianceText,
  } = MANAGER_TEXT[language];
  const { appliance } = issue;
  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });

  return (
    <>
      {isResolved ? (
        <p className="text-[15px] leading-[22px] break-words">
          {appliance
            ? [
                applianceText.categories[appliance.category],
                appliance.brand,
                appliance.model,
              ]
                .filter(Boolean)
                .join(" ")
            : text.noAppliance}
        </p>
      ) : (
        <IssueApplianceSelect
          issueId={issue.id}
          applianceId={appliance?.id ?? null}
          appliances={
            appliance && !appliances.some(({ id }) => id === appliance.id)
              ? [...appliances, appliance]
              : appliances
          }
          language={language}
        />
      )}
      {appliance && (
        <p className="text-[15px] text-muted">
          {text.warranty[appliance.warrantyStatus](
            appliance.warrantyUntil
              ? dateFormat.format(appliance.warrantyUntil)
              : "",
          )}
        </p>
      )}
    </>
  );
}
