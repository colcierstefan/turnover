import type { MetadataRoute } from "next";

import {
  APP_ACCENT_COLOR,
  APP_BACKGROUND_COLOR,
} from "@/components/app-brand.constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Turnover",
    short_name: "Turnover",
    description: "Appliances and repairs for short-term rental apartments",
    // The id installed apps already have: without it browsers take it from start_url and see a different app.
    id: "/issues",
    start_url: "/today",
    display: "standalone",
    background_color: APP_BACKGROUND_COLOR,
    theme_color: APP_ACCENT_COLOR,
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png" },
      { src: "/icon/512", sizes: "512x512", type: "image/png" },
      {
        src: "/icon/512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
