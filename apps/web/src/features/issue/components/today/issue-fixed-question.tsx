"use client";

import { useState } from "react";
import Link from "next/link";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import { BUTTON_CLASSES } from "@/components/button.constants";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function IssueFixedQuestion({
  closeHref,
  visitHref,
  variant,
  language,
}: Readonly<{
  closeHref: string;
  visitHref: string;
  variant: "primary" | "lamp";
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language].nextStep;
  const [isAsked, setIsAsked] = useState(false);

  if (!isAsked) {
    return (
      <Button type="button" variant={variant} onClick={() => setIsAsked(true)}>
        {text.wasItFixed}
      </Button>
    );
  }

  return (
    <div className="flex w-full flex-col gap-2">
      <p className="font-semibold">{text.wasItFixed}</p>
      <div className="flex flex-wrap gap-2">
        <Link href={closeHref} className={BUTTON_CLASSES[variant]}>
          {text.fixed}
        </Link>
        <Link href={visitHref} className={BUTTON_CLASSES.secondary}>
          <span className="text-foreground">{text.notFixed}</span>
        </Link>
      </div>
    </div>
  );
}
