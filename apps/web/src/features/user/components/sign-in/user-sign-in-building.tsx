import type { ReactNode } from "react";

const PLANT = (
  <svg x="5" y="52" width="46" height="46" viewBox="0 0 96 97">
    <path d="M36 96l-6-34h40l-6 34z" fill="#d8683c" />
    <path d="M56 62h14l-6 34h-8z" fill="#b9542c" />
    <path
      d="M50 62C46 38 28 30 14 31c2 21 16 33 36 31zM50 62c-1-30 14-46 32-50 5 26-8 46-32 50zM50 64c-7-20-7-44 0-62 8 18 7 42 0 62z"
      fill="#6fb58f"
    />
  </svg>
);
const PENDANT_LAMP = (
  <>
    <path d="M43 6v22" stroke="#0a2a23" strokeWidth="2.5" />
    <svg x="25" y="26" width="36" height="18" viewBox="0 0 56 28">
      <path d="M0 28a28 28 0 0 1 56 0z" fill="#f0a35c" />
      <path d="M34 1a28 28 0 0 1 22 27H40A40 40 0 0 0 34 1z" fill="#d98640" />
    </svg>
  </>
);
const TAP = (
  <svg x="10" y="48" width="50" height="50" viewBox="0 0 200 196">
    <path
      d="M52 192V84a44 44 0 0 1 88 0v22"
      stroke="#8d9ca4"
      strokeWidth="22"
    />
    <path
      d="M50 192V84a45 45 0 0 1 88-6v28"
      stroke="#c9d3d8"
      strokeWidth="15"
    />
    <path
      d="M46 190V84a49 49 0 0 1 40-47"
      stroke="#f6f9fa"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <rect x="126" y="102" width="28" height="17" rx="3" fill="#77878f" />
    <rect x="126" y="102" width="17" height="17" rx="3" fill="#a6b3ba" />
    <path
      d="M64 132h34"
      stroke="#77878f"
      strokeWidth="11"
      strokeLinecap="round"
    />
    <path
      d="M64 129h32"
      stroke="#dbe3e7"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <rect x="30" y="186" width="44" height="10" rx="3" fill="#77878f" />
  </svg>
);
const TABLE_LAMP = (
  <svg x="20" y="52" width="46" height="46" viewBox="0 0 160 160">
    <path d="M80 150V74" stroke="#77878f" strokeWidth="8" />
    <path
      d="M48 152h64"
      stroke="#51625c"
      strokeWidth="10"
      strokeLinecap="round"
    />
    <path d="M50 12h60l24 66H26z" fill="#f0a35c" />
    <path d="M92 12h18l24 66h-28z" fill="#d98640" />
  </svg>
);

export default function UserSignInBuilding({
  label,
}: Readonly<{ label: string }>) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 46 390 330"
      preserveAspectRatio="xMidYMin slice"
      fill="none"
      className="aspect-[390/330] min-h-0 w-full lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:max-h-dvh lg:self-end"
    >
      <path d="M0 60h390v316H0z" fill="#1d5a4b" />
      <path d="M0 46h390v16H0z" fill="#dfe8e3" />
      <path d="M0 62h390v6H0z" fill="#0f3c32" />
      <path d="M0 214h390v5H0zM0 370h390v5H0z" fill="#174a3e" />
      <Window x={28} y={90} isLit>
        {PLANT}
      </Window>
      <Window x={152} y={90} />
      <Window x={276} y={90} isLit>
        {PENDANT_LAMP}
      </Window>
      <Window x={28} y={244} />
      <Window x={152} y={244} isLit>
        {TAP}
      </Window>
      <Window x={276} y={244} isLit>
        {TABLE_LAMP}
      </Window>
    </svg>
  );
}

function Window({
  x,
  y,
  isLit = false,
  children,
}: Readonly<{ x: number; y: number; isLit?: boolean; children?: ReactNode }>) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="86" height="104" rx="3" fill="#0c2f27" />
      <path d="M6 6h74v92H6z" fill={isLit ? "#ffcf8c" : "#24514a"} />
      <path d="M6 6h74v26H6z" fill={isLit ? "#ffe0b0" : "#2c5d54"} />
      {children}
      <path d="M43 6v92" stroke="#0c2f27" strokeWidth="4" />
      <path d="M-5 104h96v7H-5z" fill="#dfe8e3" />
    </g>
  );
}
