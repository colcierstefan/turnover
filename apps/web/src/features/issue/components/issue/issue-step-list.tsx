export default function IssueStepList({
  steps,
}: Readonly<{ steps: ReadonlyArray<string> }>) {
  return (
    <ol className="flex flex-col gap-2 text-sm">
      {steps.map((step, index) => (
        <li key={step} className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-accent-tint text-xs font-bold text-accent-strong"
          >
            {index + 1}
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}
