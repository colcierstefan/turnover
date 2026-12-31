import type { ReactNode } from "react";

import type { ApplianceCategory } from "@turnover/core/appliance/constants/appliance.constants";

type Drawing = Readonly<{
  width: number;
  height: number;
  isWallMounted?: boolean;
  body: ReactNode;
  running?: ReactNode;
  warningLight: Readonly<{ x: number; y: number; radius: number }>;
}>;

const DRUM_CLOTHES = (
  <>
    <path
      d="M59.7 150q8-15 22-9 8-12 21-4 14-6 20 6 10-2 17.6 7A45 45 0 0 1 59.7 150z"
      fill="#d98a6a"
    />
    <path
      d="M65 158q14-14 28-5 14-9 24 2 10-4 18 3A45 45 0 0 1 65 158z"
      fill="#f3e6d3"
    />
  </>
);
const DRUM_REFLECTION = (
  <path
    d="M66 112a40 40 0 0 1 28-22"
    stroke="#ffffff"
    strokeOpacity="0.55"
    strokeWidth="6"
    strokeLinecap="round"
  />
);
const LAUNDRY_FEET = (
  <path d="M26 208h18v8H26zM156 208h18v8h-18z" fill="#3a4a45" />
);

export const APPLIANCE_DRAWINGS: Record<ApplianceCategory, Drawing> = {
  FRIDGE: {
    width: 140,
    height: 260,
    body: (
      <>
        <path d="M18 250h14v8H18zM108 250h14v8h-14z" fill="#2a3a36" />
        <rect x="8" y="6" width="124" height="246" rx="8" fill="#c3d0d3" />
        <path
          d="M112 6h12a8 8 0 0 1 8 8v230a8 8 0 0 1-8 8h-12z"
          fill="#a5b5b9"
        />
        <path d="M8 92h124" stroke="#7c8e93" strokeWidth="3" />
        <path
          d="M24 58v22M24 106v48"
          stroke="#6d7f85"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M40 20h50"
          stroke="#e3ebed"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </>
    ),
    warningLight: { x: 88, y: 48, radius: 9 },
  },
  FREEZER: {
    width: 140,
    height: 220,
    body: (
      <>
        <path d="M18 210h14v8H18zM108 210h14v8h-14z" fill="#2a3a36" />
        <rect x="8" y="6" width="124" height="206" rx="8" fill="#f7f9f8" />
        <path
          d="M114 6h10a8 8 0 0 1 8 8v190a8 8 0 0 1-8 8h-10z"
          fill="#dbe3e0"
        />
        <path
          d="M31 13v26M19.7 19.5l22.6 13M42.3 19.5l-22.6 13"
          stroke="#4f94b8"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M18 50h88v34H18zM18 90h88v34H18zM18 130h88v34H18zM18 170h88v34H18z"
          fill="#bcd9e4"
        />
        <path
          d="M18 50h88v7H18zM18 90h88v7H18zM18 130h88v7H18zM18 170h88v7H18z"
          fill="#d9ebf1"
        />
        <path
          d="M46 70h32M46 110h32M46 150h32M46 190h32"
          stroke="#5f8798"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </>
    ),
    warningLight: { x: 92, y: 27, radius: 9 },
  },
  OVEN: {
    width: 160,
    height: 156,
    body: (
      <>
        <rect x="4" y="4" width="152" height="148" rx="7" fill="#26352f" />
        <path
          d="M11 4h138a7 7 0 0 1 7 7v27H4V11a7 7 0 0 1 7-7z"
          fill="#dfe6e3"
        />
        <circle cx="28" cy="20" r="8" fill="#51625c" />
        <circle cx="52" cy="20" r="8" fill="#51625c" />
        <rect x="98" y="12" width="42" height="16" rx="3" fill="#16302a" />
        <path
          d="M22 52h116"
          stroke="#c4cfcb"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <rect x="24" y="68" width="112" height="68" rx="5" fill="#3d4c46" />
        <path d="M24 108h112" stroke="#26352f" strokeWidth="3" />
      </>
    ),
    running: (
      <g className="animate-glow">
        <rect x="24" y="68" width="112" height="68" rx="5" fill="#e79a4e" />
        <path
          d="M24 73a5 5 0 0 1 5-5h102a5 5 0 0 1 5 5v18H24z"
          fill="#f7c479"
        />
        <path d="M24 108h112" stroke="#7a4a1f" strokeWidth="3" />
      </g>
    ),
    warningLight: { x: 119, y: 20, radius: 9 },
  },
  HOB: {
    width: 160,
    height: 100,
    body: (
      <>
        <path d="M8 82h144v14H8z" fill="#dfe6e3" />
        <path d="M4 74h152v9H4z" fill="#26352f" />
        <circle cx="26" cy="89.5" r="5" fill="#51625c" />
        <circle cx="46" cy="89.5" r="5" fill="#51625c" />
        <circle cx="66" cy="89.5" r="5" fill="#51625c" />
        <path
          d="M20 72h60M98 72h44"
          stroke="#51625c"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M12 46h12M76 46h12"
          stroke="#77878f"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path d="M20 38h60v26a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z" fill="#c3d0d3" />
        <path d="M66 38h14v26a6 6 0 0 1-6 6h-8z" fill="#a5b5b9" />
        <path
          d="M18 37h64"
          stroke="#8d9ca4"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M45 28h10v7H45z" fill="#51625c" />
        <path d="M96 56h48l-5 14h-38z" fill="#d8683c" />
        <path d="M130 56h14l-5 14h-11z" fill="#b9542c" />
        <path
          d="M94 55h52"
          stroke="#f0a35c"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </>
    ),
    running: (
      <path
        className="animate-steam"
        d="M38 22q-7-6 0-12M62 22q-7-6 0-12"
        stroke="#a9c0b7"
        strokeWidth="4"
        strokeLinecap="round"
      />
    ),
    warningLight: { x: 130, y: 89, radius: 8 },
  },
  MICROWAVE: {
    width: 160,
    height: 98,
    body: (
      <>
        <path d="M18 88h16v7H18zM126 88h16v7h-16z" fill="#2a3a36" />
        <rect x="4" y="4" width="152" height="85" rx="8" fill="#dfe6e3" />
        <path
          d="M118 4h30a8 8 0 0 1 8 8v69a8 8 0 0 1-8 8h-30z"
          fill="#c3d0d3"
        />
        <rect x="14" y="15" width="92" height="63" rx="5" fill="#1b353d" />
        <path
          d="M36 66h48"
          stroke="#7d9aa3"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M42 48h36l-5 14H47z" fill="#f0a35c" />
        <path
          d="M23 38V29a5 5 0 0 1 5-5h14"
          stroke="#ffffff"
          strokeOpacity="0.5"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M112 20v53"
          stroke="#77878f"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect x="124" y="14" width="25" height="15" rx="3" fill="#16302a" />
        <path
          d="M129 42h0M144 42h0M129 55h0M144 55h0"
          stroke="#77878f"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <circle cx="136.5" cy="73" r="8" fill="#77878f" />
      </>
    ),
    warningLight: { x: 136.5, y: 21, radius: 8 },
  },
  DISHWASHER: {
    width: 200,
    height: 220,
    body: (
      <>
        {LAUNDRY_FEET}
        <rect x="10" y="8" width="180" height="202" rx="9" fill="#dfe6e3" />
        <path
          d="M168 8h13a9 9 0 0 1 9 9v184a9 9 0 0 1-9 9h-13z"
          fill="#c4cfcb"
        />
        <path
          d="M30 27h40"
          stroke="#8d9ca4"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect x="130" y="17" width="50" height="21" rx="4" fill="#16302a" />
        <path d="M18 46h164v72H18z" fill="#24393f" />
        <path
          d="M28 118a24 24 0 0 1 48 0zM60 118a24 24 0 0 1 48 0zM92 118a24 24 0 0 1 48 0zM124 118a24 24 0 0 1 48 0z"
          fill="#f7f9f8"
          stroke="#9db5bd"
          strokeWidth="3"
        />
        <path
          d="M24 82h152"
          stroke="#8d9ca4"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M44 60h18v20H44zM74 60h18v20H74zM104 60h18v20h-18z"
          fill="#8fc0d2"
        />
        <path
          d="M10 112h180v89a9 9 0 0 1-9 9H19a9 9 0 0 1-9-9z"
          fill="#f7f9f8"
        />
        <path d="M168 112h22v89a9 9 0 0 1-9 9h-13z" fill="#dfe6e3" />
        <path
          d="M48 134h104"
          stroke="#8d9ca4"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </>
    ),
    warningLight: { x: 155, y: 27, radius: 11 },
  },
  WASHING_MACHINE: {
    width: 200,
    height: 220,
    body: (
      <>
        {LAUNDRY_FEET}
        <rect x="10" y="8" width="180" height="202" rx="9" fill="#f7f9f8" />
        <path
          d="M168 8h13a9 9 0 0 1 9 9v184a9 9 0 0 1-9 9h-13z"
          fill="#dfe6e3"
        />
        <path d="M10 52h180" stroke="#d3dcd8" strokeWidth="2" />
        <rect x="22" y="20" width="50" height="20" rx="4" fill="#e4eae7" />
        <path d="M32 30h30" stroke="#b7c4be" strokeWidth="3" />
        <circle cx="110" cy="30" r="12" fill="#cdd7d3" />
        <circle cx="108" cy="28" r="9" fill="#eef2f0" />
        <path d="M108 28v-7" stroke="#51625c" strokeWidth="2.5" />
        <rect x="138" y="20" width="42" height="21" rx="4" fill="#16302a" />
        <circle cx="100" cy="130" r="62" fill="#c4cfcb" />
        <circle cx="98" cy="128" r="59" fill="#e6ecea" />
        <circle cx="100" cy="130" r="50" fill="#7d8e89" />
        <circle cx="100" cy="130" r="45" fill="#1b353d" />
        {DRUM_CLOTHES}
        {DRUM_REFLECTION}
        <rect x="154" y="118" width="9" height="26" rx="4" fill="#a9b7b2" />
      </>
    ),
    warningLight: { x: 159, y: 30, radius: 11 },
  },
  DRYER: {
    width: 200,
    height: 220,
    body: (
      <>
        {LAUNDRY_FEET}
        <rect x="10" y="8" width="180" height="202" rx="9" fill="#f7f9f8" />
        <path
          d="M168 8h13a9 9 0 0 1 9 9v184a9 9 0 0 1-9 9h-13z"
          fill="#dfe6e3"
        />
        <path d="M10 8h180v40H10z" fill="#51625c" />
        <circle cx="42" cy="28" r="12" fill="#dfe6e3" />
        <path d="M42 28v-8" stroke="#24332f" strokeWidth="3" />
        <rect x="138" y="18" width="42" height="21" rx="4" fill="#16302a" />
        <circle cx="100" cy="116" r="56" fill="#b7c4be" />
        <circle cx="98" cy="114" r="53" fill="#e6ecea" />
        <circle cx="98" cy="114" r="38" fill="#cdd7d3" />
        <rect x="146" y="102" width="9" height="26" rx="4" fill="#8d9ca4" />
        <path
          d="M58 188h84M58 199h84"
          stroke="#8d9ca4"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M80 95q-9 9.5 0 19t0 19M98 95q-9 9.5 0 19t0 19M116 95q-9 9.5 0 19t0 19"
          stroke="#d8683c"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </>
    ),
    warningLight: { x: 159, y: 28, radius: 11 },
  },
  WASHER_DRYER: {
    width: 200,
    height: 220,
    body: (
      <>
        {LAUNDRY_FEET}
        <rect x="10" y="8" width="180" height="202" rx="9" fill="#74858c" />
        <path
          d="M168 8h13a9 9 0 0 1 9 9v184a9 9 0 0 1-9 9h-13z"
          fill="#5d6d74"
        />
        <path d="M10 52h180" stroke="#5d6d74" strokeWidth="2" />
        <rect x="22" y="20" width="50" height="20" rx="4" fill="#93a3a9" />
        <circle cx="108" cy="29" r="12" fill="#dfe6e3" />
        <path d="M108 29v-8" stroke="#24332f" strokeWidth="3" />
        <rect x="138" y="20" width="42" height="21" rx="4" fill="#16302a" />
        <circle cx="100" cy="130" r="62" fill="#5d6d74" />
        <circle cx="98" cy="128" r="59" fill="#c3d0d3" />
        <circle cx="100" cy="130" r="50" fill="#51625c" />
        <circle cx="100" cy="130" r="45" fill="#1b353d" />
        {DRUM_CLOTHES}
        <path
          d="M84 98q-7 7 0 14t0 14M101 98q-7 7 0 14t0 14M118 98q-7 7 0 14t0 14"
          stroke="#f0a35c"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect x="154" y="118" width="9" height="26" rx="4" fill="#dfe6e3" />
      </>
    ),
    warningLight: { x: 159, y: 30, radius: 11 },
  },
  AIR_CONDITIONER: {
    width: 220,
    height: 124,
    isWallMounted: true,
    body: (
      <>
        <rect x="4" y="8" width="212" height="66" rx="12" fill="#f7f9f8" />
        <path
          d="M4 54h212v8a12 12 0 0 1-12 12H16a12 12 0 0 1-12-12z"
          fill="#cfdad5"
        />
        <path
          d="M22 63h176"
          stroke="#51625c"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </>
    ),
    running: (
      <>
        <circle cx="196" cy="28" r="4" fill="#4fae86" />
        <path
          className="animate-air"
          d="M50 88q-9 13 0 26M110 88q-9 13 0 26M170 88q-9 13 0 26"
          stroke="#a9c0b7"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </>
    ),
    warningLight: { x: 192, y: 30, radius: 11 },
  },
  WATER_HEATER: {
    width: 100,
    height: 156,
    isWallMounted: true,
    body: (
      <>
        <rect x="8" y="4" width="84" height="132" rx="22" fill="#f7f9f8" />
        <path
          d="M70 4a22 22 0 0 1 22 22v88a22 22 0 0 1-22 22h-6V4z"
          fill="#cfdad5"
        />
        <circle cx="42" cy="100" r="14" fill="#cdd7d3" />
        <path
          d="M42 100l6-8"
          stroke="#51625c"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M32 136v18" stroke="#4f94b8" strokeWidth="7" />
        <path d="M64 136v18" stroke="#d8683c" strokeWidth="7" />
      </>
    ),
    running: <circle cx="42" cy="32" r="5" fill="#4fae86" />,
    warningLight: { x: 42, y: 34, radius: 11 },
  },
  EXTRACTOR_HOOD: {
    width: 160,
    height: 124,
    isWallMounted: true,
    body: (
      <>
        <path d="M56 0h48v64H56z" fill="#c3d0d3" />
        <path d="M88 0h16v64H88z" fill="#a5b5b9" />
        <path d="M56 62h48l50 38H6z" fill="#dfe6e3" />
        <path d="M88 62h16l50 38h-34z" fill="#c3d0d3" />
        <path d="M6 98h148v16H6z" fill="#8d9ca4" />
        <path
          d="M66 106h0M80 106h0M94 106h0"
          stroke="#eef2f0"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </>
    ),
    running: (
      <path
        className="animate-glow"
        d="M28 117h26M106 117h26"
        stroke="#ffd08a"
        strokeWidth="6"
        strokeLinecap="round"
      />
    ),
    warningLight: { x: 130, y: 106, radius: 9 },
  },
  TV: {
    width: 200,
    height: 124,
    isWallMounted: true,
    body: (
      <>
        <rect x="4" y="6" width="192" height="112" rx="6" fill="#16211f" />
        <path d="M11 13h178v94H11z" fill="#2f5964" />
        <path d="M11 13h84l-46 94H11z" fill="#437482" />
        <path d="M112 13h26L92 107H66z" fill="#437482" />
        <path
          d="M90 113h20"
          stroke="#77878f"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </>
    ),
    warningLight: { x: 178, y: 101, radius: 10 },
  },
  COFFEE_MACHINE: {
    width: 104,
    height: 108,
    body: (
      <>
        <path d="M10 4h84v24H50v62h44v14H10z" fill="#93a3a9" />
        <path d="M10 4h26v100H10z" fill="#74858c" />
        <path d="M62 28h18v8H62z" fill="#51625c" />
        <path d="M56 62h30l-4 26H60z" fill="#d8683c" />
        <path d="M86 68h5a5 5 0 0 1 0 11h-6" stroke="#d8683c" strokeWidth="4" />
      </>
    ),
    running: (
      <path
        className="animate-steam"
        d="M66 57q-5-5 0-10M77 57q-5-5 0-10"
        stroke="#a9c0b7"
        strokeWidth="3"
        strokeLinecap="round"
      />
    ),
    warningLight: { x: 72, y: 16, radius: 8 },
  },
  OTHER: {
    width: 110,
    height: 130,
    isWallMounted: true,
    body: (
      <>
        <rect x="8" y="4" width="94" height="94" rx="14" fill="#f7f9f8" />
        <path
          d="M86 4h2a14 14 0 0 1 14 14v66a14 14 0 0 1-14 14h-2z"
          fill="#cfdad5"
        />
        <circle cx="48" cy="51" r="33" fill="#cfdad5" />
        <circle cx="48" cy="51" r="28" fill="#b7c4be" />
        <path
          d="M48 56v26q0 16 16 16t16 16v14"
          stroke="#77878f"
          strokeWidth="8"
        />
        <rect x="29" y="32" width="38" height="38" rx="12" fill="#33443f" />
        <path
          d="M40 44v14M56 44v14"
          stroke="#51625c"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </>
    ),
    warningLight: { x: 86, y: 20, radius: 9 },
  },
};
