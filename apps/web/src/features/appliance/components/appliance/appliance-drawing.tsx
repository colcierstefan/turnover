import type { ComponentProps } from "react";

import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";

import { APPLIANCE_DRAWINGS } from "@/features/appliance/constants/appliance-drawing.constants";

export default function ApplianceDrawing({
  category,
  hasProblem = false,
  ...props
}: Readonly<
  Omit<ComponentProps<"svg">, "viewBox" | "children"> & {
    category: ApplianceCategory;
    hasProblem?: boolean;
  }
>) {
  const { width, height, body, running, warningLight } =
    APPLIANCE_DRAWINGS[category];
  const { x, y, radius } = warningLight;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
      {...props}
    >
      {body}
      {hasProblem ? (
        <>
          <circle
            className="animate-warning"
            cx={x}
            cy={y}
            r={radius * 1.9}
            fill="#ffb45e"
            fillOpacity="0.6"
          />
          <circle cx={x} cy={y} r={radius} fill="#e8622c" />
          <circle
            cx={x - radius * 0.25}
            cy={y - radius * 0.25}
            r={radius * 0.45}
            fill="#ffd08a"
          />
        </>
      ) : (
        running
      )}
    </svg>
  );
}
