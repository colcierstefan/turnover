import { ImageResponse } from "next/og";

import AppBrandMark from "@/components/app-brand-mark";
import { APP_ACCENT_COLOR } from "@/components/app-brand.constants";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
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
      <AppBrandMark size={100} />
    </div>,
    size,
  );
}
