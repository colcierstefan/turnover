export default function Lamplight({
  className,
}: Readonly<{ className: string }>) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute animate-glow rounded-full bg-[radial-gradient(closest-side,rgb(255_215_154/0.62),rgb(255_215_154/0))] ${className}`}
    />
  );
}
