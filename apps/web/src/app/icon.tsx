import { ImageResponse } from "next/og";

import AppBrandMark from "@/components/app-brand-mark";
import { APP_ACCENT_COLOR } from "@/components/app-brand.constants";

const ICON_SIZES = [192, 512];

export function generateImageMetadata() {
  return ICON_SIZES.map((size) => ({
    id: String(size),
    size: { width: size, height: size },
    contentType: "image/png",
  }));
}

export default async function Icon({
  id,
}: Readonly<{ id: Promise<string | number> }>) {
  const size = Number(await id);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: APP_ACCENT_COLOR,
      }}
    >
      <AppBrandMark size={Math.round(size * 0.5)} />
    </div>,
    { width: size, height: size },
  );
}
