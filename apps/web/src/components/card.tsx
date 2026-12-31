import type { ReactNode } from "react";

const TONE_CLASSES = {
  default: "bg-surface",
  accent: "bg-accent-tint",
};

export default function Card({
  title,
  tone = "default",
  children,
}: Readonly<{
  title?: string;
  tone?: keyof typeof TONE_CLASSES;
  children: ReactNode;
}>) {
  return (
    <section
      className={`flex flex-col gap-3 rounded-[20px] p-4 [--color-field:var(--color-background)] ${TONE_CLASSES[tone]}`}
    >
      {title && (
        <h2 className="text-[17px] leading-snug font-semibold">{title}</h2>
      )}
      {children}
    </section>
  );
}
