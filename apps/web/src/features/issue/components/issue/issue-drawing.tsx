import type { ComponentProps } from "react";

import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";
import type { HandymanTrade } from "@turnover/core/handyman/constants/handyman.constants";
import type { EmergencyType } from "@turnover/core/issue/constants/issue.constants";

import TapDrawing from "@/components/tap-drawing";
import ToolboxDrawing from "@/components/toolbox-drawing";
import ApplianceDrawing from "@/features/appliance/components/appliance/appliance-drawing";

export default function IssueDrawing({
  applianceCategory,
  trade,
  emergencyType,
  hasProblem,
  ...props
}: Readonly<
  Omit<ComponentProps<"svg">, "viewBox" | "children"> & {
    applianceCategory: ApplianceCategory | null;
    trade: HandymanTrade | null;
    emergencyType: EmergencyType | null;
    hasProblem: boolean;
  }
>) {
  if (!applianceCategory) {
    return trade === "PLUMBER" || emergencyType === "WATER_LEAK" ? (
      <TapDrawing isDripping={hasProblem} {...props} />
    ) : (
      <ToolboxDrawing {...props} />
    );
  }
  return (
    <ApplianceDrawing
      category={applianceCategory}
      hasProblem={hasProblem}
      {...props}
    />
  );
}
