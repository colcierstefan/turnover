import Button from "@/components/button";

export default function IssueReportMessage({
  title,
  body,
  reportAnotherLabel,
  onReportAnother,
}: Readonly<{
  title: string;
  body: string;
  reportAnotherLabel: string;
  onReportAnother: () => void;
}>) {
  return (
    <div className="flex flex-col gap-3">
      <span className="flex size-12 items-center justify-center rounded-full bg-accent-tint text-accent">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>
      <h2 className="text-[28px] leading-[34px] font-bold tracking-tight">
        {title}
      </h2>
      <p className="text-base leading-6 text-foreground-soft">{body}</p>
      <Button variant="secondary" className="mt-3" onClick={onReportAnother}>
        {reportAnotherLabel}
      </Button>
    </div>
  );
}
