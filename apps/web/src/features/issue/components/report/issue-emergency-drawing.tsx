import type { ComponentProps } from "react";

import type { EmergencyType } from "@turnover/core/issue/constants/issue.constants";

import TapDrawing from "@/components/tap-drawing";

export default function IssueEmergencyDrawing({
  emergencyType,
  ...props
}: Readonly<
  Omit<ComponentProps<"svg">, "viewBox" | "children"> & {
    emergencyType: EmergencyType;
  }
>) {
  switch (emergencyType) {
    case "GAS_SMELL":
      return (
        <svg viewBox="0 0 190 185" fill="none" aria-hidden="true" {...props}>
          <rect x="30" y="6" width="130" height="166" rx="3" fill="#4d1811" />
          <rect x="38" y="14" width="114" height="150" fill="#a9cbd6" />
          <path d="M38 118c22-14 40-4 58-12s36-8 56 2v56H38z" fill="#6fa58f" />
          <path d="M38 136c30-10 70 6 114-6v34H38z" fill="#4c8471" />
          <circle cx="122" cy="44" r="11" fill="#fff1d6" />
          <path d="M30 6L4 22v166l26-16z" fill="#f3e7e2" />
          <path d="M25 22L10 31v142l15-9z" fill="#c5dde4" />
          <path d="M160 6l26 16v166l-26-16z" fill="#f3e7e2" />
          <path d="M165 22l15 9v142l-15-9z" fill="#c5dde4" />
          <path
            className="animate-air"
            d="M56 74q16-9 32 0t32 0M70 94q16-9 32 0t32 0"
            stroke="#ffffff"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path d="M22 172h146v9H22z" fill="#f3e7e2" />
        </svg>
      );
    case "WATER_LEAK":
      return <TapDrawing isDripping {...props} />;
    case "ELECTRICAL_BURNING":
      return (
        <svg viewBox="0 0 190 185" fill="none" aria-hidden="true" {...props}>
          <rect x="20" y="30" width="112" height="112" rx="14" fill="#f3e7e2" />
          <path
            d="M118 30a14 14 0 0 1 14 14v84a14 14 0 0 1-14 14h-10V30z"
            fill="#d9c5be"
          />
          <circle cx="74" cy="86" r="37" fill="#c9b2aa" />
          <circle cx="74" cy="86" r="31" fill="#e6d5cf" />
          <circle cx="62" cy="86" r="5.5" fill="#4d1811" />
          <circle cx="86" cy="86" r="5.5" fill="#4d1811" />
          <path
            d="M50 62q10-22 26-20 20 0 24 22-10-10-24-9-16-1-26 7z"
            fill="#4d1811"
            fillOpacity="0.55"
          />
          <path
            className="animate-steam"
            d="M64 24c-8-8 8-12 0-20M86 24c-8-8 8-12 0-20"
            stroke="#f6dcd4"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M160 185v-22"
            stroke="#24332f"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M153 112v-16M167 112v-16"
            stroke="#c3d0d3"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M143 112h34v26a17 17 0 0 1-10 16v11h-14v-11a17 17 0 0 1-10-16z"
            fill="#3a4a45"
          />
        </svg>
      );
  }
}
