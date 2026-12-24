import "server-only";

import { cookies } from "next/headers";

import type { ReporterLanguage } from "@turnover/core/issue/constants/issue.constants";

import { getBrowserLanguage } from "@/server/browser-language.server";

export const REPORTER_LANGUAGE_COOKIE = "reporter-language";

export const getReporterLanguage = async (): Promise<ReporterLanguage> => {
  const chosen = (await cookies()).get(REPORTER_LANGUAGE_COOKIE)?.value;
  if (chosen === "EN" || chosen === "RO") return chosen;
  return getBrowserLanguage();
};
