import type { ComponentProps, ReactNode } from "react";

export default function Input({
  label,
  aside,
  className = "",
  ...props
}: Readonly<ComponentProps<"input"> & { label: string; aside?: ReactNode }>) {
  const labelText = (
    <span className="text-[13px] font-semibold text-foreground-soft">
      {label}
    </span>
  );

  return (
    <label className="flex flex-col gap-1.5">
      {aside ? (
        <span className="flex items-center justify-between gap-2">
          {labelText}
          {aside}
        </span>
      ) : (
        labelText
      )}
      <input
        className={`h-12 min-w-0 rounded-xl border-[1.5px] border-line-strong bg-surface px-3.5 text-base text-foreground focus:border-accent focus:outline-none ${className}`}
        {...props}
      />
    </label>
  );
}
