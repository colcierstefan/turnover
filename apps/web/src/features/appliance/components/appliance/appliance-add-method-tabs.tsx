"use client";

import { useId, useState, type ReactNode } from "react";

export default function ApplianceAddMethodTabs({
  label,
  methods,
}: Readonly<{
  label: string;
  methods: ReadonlyArray<{ label: string; panel: ReactNode }>;
}>) {
  const id = useId();
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <div className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label={label}
        className="flex gap-1 rounded-xl bg-surface-muted p-1"
      >
        {methods.map((method, index) => {
          const isSelected = index === selectedIndex;
          return (
            <button
              key={method.label}
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              aria-selected={isSelected}
              aria-controls={`${id}-panel-${index}`}
              onClick={() => setSelectedIndex(index)}
              className={`min-h-11 flex-1 rounded-[9px] px-2 text-sm font-semibold ${isSelected ? "bg-surface text-foreground shadow-sm" : "text-muted"}`}
            >
              {method.label}
            </button>
          );
        })}
      </div>
      {methods.map((method, index) => (
        <div
          key={method.label}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={index !== selectedIndex}
        >
          {method.panel}
        </div>
      ))}
    </div>
  );
}
