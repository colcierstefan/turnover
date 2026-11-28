import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";

const WASHER_PATH =
  "M5 2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM3 7h18M12 20a5 5 0 1 0 0-10 5 5 0 0 0 0 10z";

const ICON_PATHS: Record<ApplianceCategory, string> = {
  FRIDGE: "M5 2h14v20H5zM5 10h14M9 6v1M9 14v3",
  FREEZER:
    "M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07M9 3l3 3 3-3M9 21l3-3 3 3",
  OVEN: "M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM3 8h18M7 12h10v5H7zM7 5.5h.01M11 5.5h.01",
  HOB: "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z",
  MICROWAVE:
    "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM5 8h11v8H5zM19 9v.01M19 12v.01",
  DISHWASHER:
    "M5 2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM3 7h18M7 4.5h.01M10 4.5h.01M8 12h8M8 16h8",
  WASHING_MACHINE: WASHER_PATH,
  DRYER: WASHER_PATH,
  WASHER_DRYER: WASHER_PATH,
  AIR_CONDITIONER:
    "M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2",
  WATER_HEATER:
    "M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z",
  EXTRACTOR_HOOD: "M8 3h8v6l5 6H3l5-6zM3 15h18v3H3z",
  TV: "M3 5h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 22h8M12 18v4",
  COFFEE_MACHINE:
    "M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM6 2v2M10 2v2M14 2v2",
  OTHER: "M12 22v-5M9 8V2M15 8V2M18 8v5a6 6 0 0 1-12 0V8z",
};

const SIZES = {
  medium: { box: "size-10 rounded-xl", iconSize: 22 },
  large: { box: "size-14 rounded-2xl", iconSize: 28 },
};

export default function ApplianceCategoryIcon({
  category,
  size = "medium",
}: Readonly<{
  category: ApplianceCategory;
  size?: keyof typeof SIZES;
}>) {
  const { box, iconSize } = SIZES[size];

  return (
    <span
      className={`flex shrink-0 items-center justify-center bg-accent-tint text-accent-strong ${box}`}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={ICON_PATHS[category]} />
      </svg>
    </span>
  );
}
