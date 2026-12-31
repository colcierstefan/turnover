import type { ReactNode } from "react";

import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";

import PlantDrawing from "@/components/plant-drawing";
import TapDrawing from "@/components/tap-drawing";
import ApplianceDrawing from "@/features/appliance/components/appliance/appliance-drawing";

type KitchenAppliance = Readonly<{
  id: string;
  category: ApplianceCategory;
  hasProblem: boolean;
}>;
type Place = Readonly<{
  area: "tall" | "underCounter" | "counter" | "wall";
  width: number;
  height: number;
  top?: number;
}>;

const SLOT_WIDTH = 54;
const HEIGHT = 128;
const COUNTER_TOP = 66;
const MIN_COUNTER_SLOTS = 2;
const MIN_GAP = 4;
const DECORATION_SIZE = 26;

// The order decides which appliances are drawn when they do not all fit.
const PLACES: Record<ApplianceCategory, Place> = {
  FRIDGE: { area: "tall", width: 52, height: 97 },
  WASHING_MACHINE: { area: "underCounter", width: 52, height: 57 },
  WASHER_DRYER: { area: "underCounter", width: 52, height: 57 },
  OVEN: { area: "underCounter", width: 52, height: 51 },
  DISHWASHER: { area: "underCounter", width: 52, height: 57 },
  DRYER: { area: "underCounter", width: 52, height: 57 },
  FREEZER: { area: "tall", width: 52, height: 82 },
  HOB: { area: "counter", width: 42, height: 26 },
  COFFEE_MACHINE: { area: "counter", width: 25, height: 26 },
  MICROWAVE: { area: "counter", width: 42, height: 26 },
  AIR_CONDITIONER: { area: "wall", width: 64, height: 36, top: 2 },
  EXTRACTOR_HOOD: { area: "wall", width: 44, height: 34, top: 0 },
  WATER_HEATER: { area: "wall", width: 24, height: 37, top: 2 },
  TV: { area: "wall", width: 54, height: 33, top: 4 },
  OTHER: { area: "wall", width: 18, height: 21, top: 16 },
};
const CATEGORIES_IN_ORDER = Object.keys(PLACES);

export default function UnitKitchen({
  appliances,
  slotCount,
  className,
}: Readonly<{
  appliances: ReadonlyArray<KitchenAppliance>;
  slotCount: number;
  className: string;
}>) {
  const inArea = (area: Place["area"]) =>
    appliances
      .filter((appliance) => PLACES[appliance.category].area === area)
      .sort(compareAppliances);
  const tall = inArea("tall").slice(0, slotCount - MIN_COUNTER_SLOTS);
  const counterSlots = slotCount - tall.length;
  const counterWidth = counterSlots * SLOT_WIDTH;
  const underCounter = inArea("underCounter").slice(0, counterSlots);
  const cupboardCount = counterSlots - underCounter.length;
  const onCounter = pickFitting(inArea("counter"), counterWidth);
  const onWall = pickFitting(inArea("wall"), counterWidth);

  const decorations = [
    ...(cupboardCount > 0 ? [TapDrawing] : []),
    PlantDrawing,
  ];
  const freeCounterWidth =
    counterWidth -
    onCounter.reduce(
      (total, { category }) => total + PLACES[category].width + MIN_GAP,
      0,
    );
  const counterItems = [
    ...decorations
      .slice(0, Math.floor(freeCounterWidth / (DECORATION_SIZE + MIN_GAP)))
      .map((Decoration, index) => ({
        width: DECORATION_SIZE,
        render: (x: number) => (
          <Decoration
            key={index}
            x={x}
            y={COUNTER_TOP - DECORATION_SIZE}
            width={DECORATION_SIZE}
            height={DECORATION_SIZE}
          />
        ),
      })),
    ...onCounter.map((appliance) => ({
      width: PLACES[appliance.category].width,
      render: (x: number) =>
        drawAppliance(
          appliance,
          x,
          COUNTER_TOP - PLACES[appliance.category].height,
        ),
    })),
  ];

  return (
    <svg
      viewBox={`0 0 ${slotCount * SLOT_WIDTH} ${HEIGHT}`}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d={`M0 ${COUNTER_TOP + 5}h${counterWidth}V${HEIGHT}H0z`}
        fill="currentColor"
      />
      <path d={`M0 ${COUNTER_TOP}h${counterWidth}v5H0z`} fill="#f7f9f8" />
      <path d={`M0 ${COUNTER_TOP + 5}h${counterWidth}v2H0z`} fill="#b9c8c1" />
      {Array.from({ length: cupboardCount }, (_, index) => (
        <g key={index} transform={`translate(${index * SLOT_WIDTH} 0)`}>
          <path d="M3 76h48v49H3z" fill="#ffffff" fillOpacity="0.14" />
          <path
            d="M43 84v10"
            stroke="#f7f9f8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      ))}
      {[...underCounter, ...tall].map((appliance, index) =>
        drawAppliance(
          appliance,
          (cupboardCount + index) * SLOT_WIDTH + 1,
          HEIGHT - PLACES[appliance.category].height,
        ),
      )}
      {spread(counterItems, counterWidth)}
      {spread(
        onWall.map((appliance) => ({
          width: PLACES[appliance.category].width,
          render: (x: number) =>
            drawAppliance(appliance, x, PLACES[appliance.category].top ?? 0),
        })),
        counterWidth,
      )}
    </svg>
  );
}

const compareAppliances = (first: KitchenAppliance, second: KitchenAppliance) =>
  Number(second.hasProblem) - Number(first.hasProblem) ||
  CATEGORIES_IN_ORDER.indexOf(first.category) -
    CATEGORIES_IN_ORDER.indexOf(second.category);

const pickFitting = (
  appliances: ReadonlyArray<KitchenAppliance>,
  width: number,
) => {
  let freeWidth = width;
  return appliances.filter(({ category }) => {
    const neededWidth = PLACES[category].width + MIN_GAP;
    if (neededWidth > freeWidth) return false;
    freeWidth -= neededWidth;
    return true;
  });
};

const spread = (
  items: ReadonlyArray<{
    width: number;
    render: (x: number) => ReactNode;
  }>,
  width: number,
) => {
  const usedWidth = items.reduce((total, item) => total + item.width, 0);
  const gap = (width - usedWidth) / items.length;
  return items.map((item, index) =>
    item.render(
      items
        .slice(0, index)
        .reduce((x, { width: before }) => x + before + gap, gap / 2),
    ),
  );
};

const drawAppliance = (appliance: KitchenAppliance, x: number, y: number) => (
  <ApplianceDrawing
    key={appliance.id}
    category={appliance.category}
    hasProblem={appliance.hasProblem}
    x={x}
    y={y}
    width={PLACES[appliance.category].width}
    height={PLACES[appliance.category].height}
  />
);
