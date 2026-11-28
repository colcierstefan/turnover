import type { ReactNode } from "react";

const TONE_CLASSES = {
  emergency: "bg-emergency-tint text-emergency-text",
  attention: "bg-attention-tint text-attention-text",
  neutral: "bg-neutral-tint text-neutral-text",
  accent: "bg-accent-tint text-accent-strong",
  muted: "bg-surface-muted text-muted",
};

export default function StatusChip({
  tone,
  children,
}: Readonly<{ tone: keyof typeof TONE_CLASSES; children: ReactNode }>) {
  return (
    <span
      className={`inline-flex h-7 shrink-0 items-center rounded-full px-2.5 text-xs font-semibold ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
