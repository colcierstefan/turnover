import type { ReactNode } from "react";

const TONE_CLASSES = {
  default: "border-line bg-surface",
  accent: "border-accent-line bg-accent-tint",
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
      className={`flex flex-col gap-3 rounded-2xl border p-4 ${TONE_CLASSES[tone]}`}
    >
      {title && (
        <h2
          className={`text-xs font-semibold tracking-wider uppercase ${tone === "accent" ? "text-accent-strong" : "text-muted"}`}
        >
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}
