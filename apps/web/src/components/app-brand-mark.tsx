export default function AppBrandMark({ size }: Readonly<{ size: number }>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path d="M3 1h6.35v15H3zM10.65 1H17v15h-6.35z" fill="#ffcf8c" />
      <path d="M3 1h6.35v4.6H3zM10.65 1H17v4.6h-6.35z" fill="#ffe0b0" />
      <path d="M1.2 16h17.6v2.4H1.2z" fill="#dfe8e3" />
    </svg>
  );
}
