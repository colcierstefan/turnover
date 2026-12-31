export default function StatTile({
  value,
  label,
  isAlert = false,
}: Readonly<{ value: string; label: string; isAlert?: boolean }>) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-2xl bg-surface p-3">
      <span
        className={`text-title tabular-nums ${isAlert ? "text-attention-text" : "text-foreground"}`}
      >
        {value}
      </span>
      <span className="text-[13px] leading-[17px] text-muted">{label}</span>
    </div>
  );
}
