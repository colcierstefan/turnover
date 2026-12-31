import type { ReactNode } from "react";

const TONE_CLASSES = {
  emergency: "bg-emergency text-white",
  attention: "bg-attention-tint text-attention-text",
  neutral: "bg-neutral-tint",
  accent: "bg-accent text-white",
  muted: "bg-line",
};

export default function StatusChip({
  tone,
  children,
}: Readonly<{ tone: keyof typeof TONE_CLASSES; children: ReactNode }>) {
  return (
    <span
      className={`inline-flex h-7 shrink-0 items-center rounded-full px-3 text-[13px] font-semibold ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
