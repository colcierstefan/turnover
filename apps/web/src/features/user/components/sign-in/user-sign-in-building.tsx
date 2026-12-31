import type { ReactNode } from "react";

import PlantDrawing from "@/components/plant-drawing";
import TapDrawing from "@/components/tap-drawing";

const PENDANT_LAMP = (
  <>
    <path d="M43 6v22" stroke="#0a2a23" strokeWidth="2.5" />
    <svg x="25" y="26" width="36" height="18" viewBox="0 0 56 28">
      <path d="M0 28a28 28 0 0 1 56 0z" fill="#f0a35c" />
      <path d="M34 1a28 28 0 0 1 22 27H40A40 40 0 0 0 34 1z" fill="#d98640" />
    </svg>
  </>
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
        <PlantDrawing x="5" y="52" width="46" height="46" />
      </Window>
      <Window x={152} y={90} />
      <Window x={276} y={90} isLit>
        {PENDANT_LAMP}
      </Window>
      <Window x={28} y={244} />
      <Window x={152} y={244} isLit>
        <TapDrawing x="10" y="48" width="50" height="50" />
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
