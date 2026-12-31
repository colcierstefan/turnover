import type { ComponentProps } from "react";

export default function ToolboxDrawing(
  props: Readonly<Omit<ComponentProps<"svg">, "viewBox" | "children">>,
) {
  return (
    <svg viewBox="0 0 200 152" fill="none" aria-hidden="true" {...props}>
      <path
        d="M70 44V28a10 10 0 0 1 10-10h40a10 10 0 0 1 10 10v16"
        stroke="#24332f"
        strokeWidth="10"
      />
      <rect x="8" y="42" width="184" height="104" rx="10" fill="#f0a35c" />
      <path
        d="M168 42h14a10 10 0 0 1 10 10v84a10 10 0 0 1-10 10h-14z"
        fill="#d98640"
      />
      <path d="M8 82h184v9H8z" fill="#b9682c" />
      <rect x="42" y="74" width="22" height="26" rx="4" fill="#dfe7ea" />
      <rect x="136" y="74" width="22" height="26" rx="4" fill="#dfe7ea" />
    </svg>
  );
}
