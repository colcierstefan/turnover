import type { ComponentProps } from "react";

export default function TapDrawing({
  isDripping = false,
  ...props
}: Readonly<
  Omit<ComponentProps<"svg">, "viewBox" | "children"> & {
    isDripping?: boolean;
  }
>) {
  return (
    <svg viewBox="0 0 200 196" fill="none" aria-hidden="true" {...props}>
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
      {isDripping && (
        <>
          <path
            className="animate-drop"
            d="M140 128c6 8 9 13 9 17a9 9 0 0 1-18 0c0-4 3-9 9-17z"
            fill="#2f7fb8"
          />
          <ellipse
            className="origin-center animate-ring opacity-0 [transform-box:fill-box]"
            cx="140"
            cy="190"
            rx="26"
            ry="5"
            stroke="#2f7fb8"
            strokeWidth="3"
          />
        </>
      )}
    </svg>
  );
}
