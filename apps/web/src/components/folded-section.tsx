import type { ReactNode } from "react";

export default function FoldedSection({
  title,
  note,
  sectionName,
  children,
}: Readonly<{
  title: string;
  note?: string;
  sectionName?: string;
  children: ReactNode;
}>) {
  return (
    <details data-section={sectionName} className="group border-t border-line">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2 py-2 [&::-webkit-details-marker]:hidden">
        <h2 className="min-w-0 flex-1 text-base font-semibold">{title}</h2>
        {note && (
          <span className="max-w-1/2 text-right text-[15px] text-muted">
            {note}
          </span>
        )}
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0 transition-transform group-open:rotate-90"
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
      </summary>
      <div className="flex flex-col gap-4 pt-1 pb-5">{children}</div>
    </details>
  );
}
