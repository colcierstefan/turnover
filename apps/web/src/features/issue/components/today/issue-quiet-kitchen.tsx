import PlantDrawing from "@/components/plant-drawing";
import TapDrawing from "@/components/tap-drawing";
import ApplianceDrawing from "@/features/appliance/components/appliance/appliance-drawing";

export default function IssueQuietKitchen() {
  return (
    <svg
      viewBox="0 0 390 450"
      fill="none"
      aria-hidden="true"
      className="block w-full overflow-visible"
    >
      <defs>
        <linearGradient id="quiet-kitchen-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f9fb8" />
          <stop offset="0.62" stopColor="#f0c08a" />
          <stop offset="1" stopColor="#f3a766" />
        </linearGradient>
        <radialGradient id="quiet-kitchen-lamplight">
          <stop offset="0" stopColor="#ffdd9e" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffdd9e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="26" y="58" width="168" height="150" rx="4" fill="#0c2f27" />
      <path d="M33 65h154v136H33z" fill="url(#quiet-kitchen-dusk)" />
      <path
        d="M33 201v-42h22v-16h24v24h20v-34h10l8-12 8 12h10v26h24v-14h28v56z"
        fill="#3d6b72"
      />
      <path d="M33 201v-20h40v-12h26v14h34v-10h30v12h24v16z" fill="#27525a" />
      <path
        d="M62 160v5M70 160v5M118 146v6M126 146v6M170 156v5M178 156v5M52 188v4M112 190v4M150 184v4"
        stroke="#ffd58c"
        strokeWidth="4"
      />
      <path d="M110 65v136M33 118h154" stroke="#0c2f27" strokeWidth="5" />
      <path d="M20 208h180v8H20z" fill="#e8eeea" />
      <path d="M250 0v64" stroke="#0a2a23" strokeWidth="3" />
      <ellipse
        className="animate-glow"
        cx="250"
        cy="150"
        rx="165"
        ry="150"
        fill="url(#quiet-kitchen-lamplight)"
      />
      <path d="M222 92a28 28 0 0 1 56 0z" fill="#f0a35c" />
      <path
        d="M256 65a28 28 0 0 1 22 27h-16a40 40 0 0 0-6-27z"
        fill="#d98640"
      />
      <path d="M0 268h286v10H0z" fill="#f2f5f3" />
      <path d="M0 278h286v5H0z" fill="#c7d3cd" />
      <path d="M0 283h286v143H0z" fill="#2f6a5a" />
      <path d="M0 416h286v10H0z" fill="#0c2f27" />
      <path d="M8 291h66v118H8z" fill="#387766" />
      <path
        d="M62 306v18"
        stroke="#c7d3cd"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <ApplianceDrawing
        category="WASHING_MACHINE"
        preserveAspectRatio="xMidYMax"
        x="80"
        y="290"
        width="100"
        height="126"
      />
      <ApplianceDrawing
        category="OVEN"
        preserveAspectRatio="xMidYMax"
        x="184"
        y="290"
        width="98"
        height="126"
      />
      <ApplianceDrawing
        category="FRIDGE"
        preserveAspectRatio="xMidYMax"
        x="292"
        y="180"
        width="120"
        height="248"
      />
      <TapDrawing x="36" y="186" width="84" height="84" />
      <PlantDrawing x="198" y="186" width="82" height="83" />
      <path d="M0 426h390v24H0z" fill="#d9a878" />
      <path d="M0 426h390v5H0z" fill="#b98656" />
    </svg>
  );
}
