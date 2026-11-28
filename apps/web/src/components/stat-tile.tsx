export default function StatTile({
  value,
  label,
  isAlert = false,
}: Readonly<{ value: string; label: string; isAlert?: boolean }>) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-[14px] border border-line bg-surface p-3">
      <span
        className={`text-xl leading-[26px] font-bold break-words tabular-nums ${isAlert ? "text-emergency" : "text-foreground"}`}
      >
        {value}
      </span>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}
