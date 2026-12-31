import type { ReactNode } from "react";

export type ReportableAppliance = Readonly<{
  category: string;
  label: string;
  drawing: ReactNode;
}>;

export default function IssueReportAppliancePicker({
  label,
  somethingElseLabel,
  appliances,
}: Readonly<{
  label: string;
  somethingElseLabel: string;
  appliances: ReadonlyArray<ReportableAppliance>;
}>) {
  return (
    <fieldset>
      <legend className="sr-only">{label}</legend>
      <div className="grid grid-cols-3 gap-2">
        {[
          ...appliances,
          {
            category: "",
            label: somethingElseLabel,
            drawing: (
              <svg
                viewBox="0 0 160 160"
                fill="none"
                aria-hidden="true"
                className="size-full"
              >
                <path d="M80 150V74" stroke="#77878f" strokeWidth="8" />
                <path
                  d="M48 152h64"
                  stroke="#51625c"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path d="M50 12h60l24 66H26z" fill="#f0a35c" />
                <path d="M92 12h18l24 66h-28z" fill="#d98640" />
              </svg>
            ),
          },
        ].map((appliance) => (
          <label
            key={appliance.category}
            className="flex min-h-28 cursor-pointer flex-col items-center gap-1.5 rounded-2xl bg-surface px-1.5 pt-2.5 pb-2.5 text-center text-sm leading-4 font-semibold wrap-anywhere has-checked:bg-accent has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
          >
            <input
              type="radio"
              name="applianceCategory"
              value={appliance.category}
              className="sr-only"
            />
            <span className="h-14 w-16 shrink-0">{appliance.drawing}</span>
            <span className="my-auto">{appliance.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
