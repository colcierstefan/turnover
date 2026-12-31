import type { ComponentProps } from "react";

import type { HandymanTrade } from "@turnover/core/handyman/constants/handyman.constants";

import TapDrawing from "@/components/tap-drawing";
import ToolboxDrawing from "@/components/toolbox-drawing";
import ApplianceDrawing from "@/features/appliance/components/appliance/appliance-drawing";

export default function HandymanDrawing({
  trades,
  ...props
}: Readonly<
  Omit<ComponentProps<"svg">, "viewBox" | "children"> & {
    trades: ReadonlyArray<HandymanTrade>;
  }
>) {
  if (trades.length !== 1) return <ToolboxDrawing {...props} />;

  switch (trades[0]) {
    case "PLUMBER":
      return <TapDrawing {...props} />;
    case "APPLIANCE_TECHNICIAN":
      return (
        <ApplianceDrawing
          category="WASHING_MACHINE"
          hasProblem={false}
          {...props}
        />
      );
    case "AC_TECHNICIAN":
      return (
        <ApplianceDrawing
          category="AIR_CONDITIONER"
          hasProblem={false}
          {...props}
        />
      );
    case "ELECTRICIAN":
      return (
        <svg viewBox="0 0 100 120" fill="none" aria-hidden="true" {...props}>
          <path
            d="M50 6a36 36 0 0 0-20 66c5 4 6 9 6 16h28c0-7 1-12 6-16A36 36 0 0 0 50 6z"
            fill="#ffd08a"
          />
          <path
            d="M50 6a36 36 0 0 1 20 66c-5 4-6 9-6 16H54c8-28 14-56-4-82z"
            fill="#f6b968"
          />
          <path
            d="M40 88V62l10 8 10-8v26"
            stroke="#b9762f"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M36 90h28v7H36zM38 100h24v7H38z" fill="#77878f" />
          <path d="M43 110h14l-3 6h-8z" fill="#51625c" />
        </svg>
      );
    case "LOCKSMITH":
      return (
        <svg viewBox="0 0 100 120" fill="none" aria-hidden="true" {...props}>
          <path
            d="M26 58V40a24 24 0 0 1 48 0v18"
            stroke="#8d9ca4"
            strokeWidth="11"
          />
          <rect x="12" y="54" width="76" height="62" rx="9" fill="#f0a35c" />
          <path
            d="M68 54h11a9 9 0 0 1 9 9v44a9 9 0 0 1-9 9H68z"
            fill="#d98640"
          />
          <circle cx="50" cy="80" r="8" fill="#24332f" />
          <path
            d="M50 82v17"
            stroke="#24332f"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "GENERAL_HANDYMAN":
      return <ToolboxDrawing {...props} />;
  }
}
