import type { ComponentProps } from "react";

export default function PlantDrawing(
  props: Readonly<Omit<ComponentProps<"svg">, "viewBox" | "children">>,
) {
  return (
    <svg viewBox="0 0 96 97" fill="none" aria-hidden="true" {...props}>
      <path d="M36 96l-6-34h40l-6 34z" fill="#d8683c" />
      <path d="M56 62h14l-6 34h-8z" fill="#b9542c" />
      <path
        d="M50 62C46 38 28 30 14 31c2 21 16 33 36 31zM50 62c-1-30 14-46 32-50 5 26-8 46-32 50zM50 64c-7-20-7-44 0-62 8 18 7 42 0 62z"
        fill="#6fb58f"
      />
    </svg>
  );
}
