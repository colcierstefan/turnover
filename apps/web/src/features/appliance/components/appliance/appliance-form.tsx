"use client";

import { useActionState } from "react";

import type { ApplianceFields as ApplianceFieldValues } from "@turnover/core/appliance/schemas/appliance.schema";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Button from "@/components/button";
import Form from "@/components/form";
import {
  createAppliance,
  updateAppliance,
} from "@/features/appliance/actions/appliance.actions";
import ApplianceFields from "@/features/appliance/components/appliance/appliance-fields";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function ApplianceForm({
  target,
  values,
  language,
}: Readonly<{
  target: { unitId: string } | { applianceId: string };
  values: Record<keyof ApplianceFieldValues, string>;
  language: UserLanguage;
}>) {
  const text = MANAGER_TEXT[language];
  const isCreate = "unitId" in target;
  const [error, formAction, isPending] = useActionState(
    isCreate ? createAppliance : updateAppliance,
    null,
  );

  return (
    <Form action={formAction} className="flex flex-col gap-4">
      {isCreate ? (
        <input type="hidden" name="unitId" value={target.unitId} />
      ) : (
        <input type="hidden" name="applianceId" value={target.applianceId} />
      )}
      <ApplianceFields values={values} language={language} />
      {error && <p className="text-sm text-emergency-text">{error}</p>}
      <Button type="submit" disabled={isPending}>
        {isCreate ? text.appliance.addAppliance : text.save}
      </Button>
    </Form>
  );
}
