import "server-only";

import { headers } from "next/headers";

export const getBrowserLanguage = async (): Promise<"EN" | "RO"> => {
  const acceptLanguage = (await headers()).get("accept-language") ?? "";
  const preferred = acceptLanguage
    .split(",")
    .map((entry) => entry.trim().slice(0, 2).toLowerCase())
    .find((code) => code === "ro" || code === "en");
  return preferred === "ro" ? "RO" : "EN";
};
