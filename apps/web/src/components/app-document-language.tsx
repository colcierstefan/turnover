"use client";

import { useEffect } from "react";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

// The root layout cannot read the signed-in user without making every page dynamic.
export default function AppDocumentLanguage({
  language,
}: Readonly<{ language: UserLanguage }>) {
  useEffect(() => {
    document.documentElement.lang = language.toLowerCase();
  }, [language]);
  return null;
}
