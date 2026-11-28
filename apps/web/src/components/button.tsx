import type { ComponentProps } from "react";

const VARIANT_CLASSES = {
  primary: "bg-accent text-white",
  secondary: "border-[1.5px] border-line-strong bg-surface text-foreground",
  "accent-outline":
    "border-[1.5px] border-accent bg-surface text-accent-strong",
  danger: "border-[1.5px] border-emergency bg-surface text-emergency-text",
};

export default function Button({
  variant = "primary",
  className = "",
  ...props
}: Readonly<
  ComponentProps<"button"> & { variant?: keyof typeof VARIANT_CLASSES }
>) {
  return (
    <button
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-center text-[15px] font-semibold disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
}
