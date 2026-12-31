"use client";

import { useActionState } from "react";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import Form from "@/components/form";
import { createHandyman } from "@/features/handyman/actions/handyman.actions";
import HandymanFields from "@/features/handyman/components/handyman/handyman-fields";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

// Next.js keeps the page mounted but hidden after a navigation, so the next visit would show the last handyman's details.
const resetWhenHidden = (form: HTMLFormElement | null) => () => form?.reset();

export default function HandymanCreateForm({
  language,
}: Readonly<{ language: UserLanguage }>) {
  const text = MANAGER_TEXT[language].handymen;
  const [error, formAction, isPending] = useActionState(createHandyman, null);

  return (
    <Form
      ref={resetWhenHidden}
      action={formAction}
      className="flex flex-col gap-4"
    >
      <HandymanFields language={language} />
      {error && <p className="text-sm text-attention-text">{error}</p>}
      <Button type="submit" disabled={isPending}>
        {text.addHandyman}
      </Button>
    </Form>
  );
}
