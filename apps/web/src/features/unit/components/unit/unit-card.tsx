import type { ComponentProps } from "react";
import Link from "next/link";

import type { UnitStatus } from "@turnover/core/unit/utils/unit-status.utils";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Lamplight from "@/components/lamplight";
import UnitKitchen from "@/features/unit/components/unit/unit-kitchen";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const TONES = {
  emergency: {
    card: "bg-emergency text-white",
    address: "text-emergency-tint",
    status: "text-lamp-light",
    cupboards: "text-[#96493d]",
  },
  lit: {
    card: "bg-accent text-white",
    address: "text-accent-muted",
    status: "text-lamp-light",
    cupboards: "text-[#2f6a5a]",
  },
  waiting: {
    card: "bg-mist",
    address: "text-muted",
    status: "",
    cupboards: "text-[#8ba9b3]",
  },
  calm: {
    card: "bg-surface",
    address: "text-muted",
    status: "",
    cupboards: "text-[#7fa596]",
  },
};

export default function UnitCard({
  unit,
  appliances,
  isFirst,
  language,
}: Readonly<{
  unit: Readonly<{
    id: string;
    name: string;
    address: string;
    status: UnitStatus;
  }>;
  appliances: ComponentProps<typeof UnitKitchen>["appliances"];
  isFirst: boolean;
  language: UserLanguage;
}>) {
  const { status } = unit;
  const isCalm = status.kind === "VISIT_COMING" || status.kind === "ALL_QUIET";
  const toneName =
    status.kind === "EMERGENCY"
      ? "emergency"
      : isCalm
        ? "calm"
        : isFirst
          ? "lit"
          : "waiting";
  const tone = TONES[toneName];

  return (
    <Link
      href={`/units/${unit.id}`}
      className={`relative flex min-h-[146px] flex-col overflow-hidden rounded-[20px] p-4 ${tone.card}`}
    >
      {toneName === "lit" && (
        <Lamplight className="-top-22 -right-15 size-75" />
      )}
      <UnitKitchen
        appliances={appliances}
        slotCount={3}
        className={`absolute right-0 bottom-0 w-[162px] ${tone.cupboards}`}
      />
      <span className="relative flex w-[calc(100%-154px)] flex-1 flex-col">
        <span className="line-clamp-3 text-xl leading-[1.15] font-semibold tracking-[-0.02em] break-words">
          {unit.name}
        </span>
        <span
          className={`mt-1 line-clamp-2 text-sm break-words ${tone.address}`}
        >
          {unit.address}
        </span>
        <span
          className={`mt-auto pt-3 text-[15px] leading-tight font-semibold break-words ${tone.status}`}
        >
          {getStatusText(status, appliances, language)}
        </span>
      </span>
    </Link>
  );
}

const getStatusText = (
  status: UnitStatus,
  appliances: ComponentProps<typeof UnitKitchen>["appliances"],
  language: UserLanguage,
) => {
  const { locale, issues, units, appliance } = MANAGER_TEXT[language];
  const getApplianceName = (applianceId: string | null) => {
    const match = appliances.find(({ id }) => id === applianceId);
    return match ? appliance.categories[match.category] : null;
  };

  switch (status.kind) {
    case "EMERGENCY":
      return issues.emergency(issues.emergencyTypes[status.emergencyType]);
    case "VISIT_PASSED":
      return units.wasItFixed(getApplianceName(status.applianceId));
    case "OPEN_ISSUE":
      return (
        status.problemTitle ??
        units.openIssue(getApplianceName(status.applianceId))
      );
    case "OPEN_ISSUES":
      return units.openIssues(status.count);
    case "VISIT_COMING":
      return units.visitOn(
        getApplianceName(status.applianceId),
        new Intl.DateTimeFormat(locale, {
          day: "numeric",
          month: "long",
          timeZone: "UTC",
        }).format(status.scheduledFor),
        status.scheduledTime,
      );
    case "ALL_QUIET":
      return units.allQuiet;
  }
};
