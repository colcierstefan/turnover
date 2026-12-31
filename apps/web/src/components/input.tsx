import type { ComponentProps, ReactNode } from "react";

export default function Input({
  label,
  aside,
  className = "",
  ...props
}: Readonly<ComponentProps<"input"> & { label: string; aside?: ReactNode }>) {
  const labelText = <span className="text-[15px] font-semibold">{label}</span>;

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
        className={`h-13 min-w-0 rounded-2xl bg-field px-4 text-base ${className}`}
        {...props}
      />
    </label>
  );
}
