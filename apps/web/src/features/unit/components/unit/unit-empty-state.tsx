import Link from "next/link";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import { BUTTON_CLASSES } from "@/components/button.constants";
import Lamplight from "@/components/lamplight";
import UnitKitchen from "@/features/unit/components/unit/unit-kitchen";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

export default function UnitEmptyState({
  language,
}: Readonly<{ language: UserLanguage }>) {
  const text = MANAGER_TEXT[language].units;

  return (
    <section className="relative flex flex-col overflow-hidden rounded-[20px] bg-accent text-white">
      <Lamplight className="-right-20 -bottom-24 size-100" />
      <div className="relative flex flex-col gap-3 px-5 pt-6">
        <h2 className="text-headline text-balance">{text.emptyTitle}</h2>
        <p className="text-base text-accent-muted">{text.emptyIntro}</p>
        <Link href="/units/new" className={`${BUTTON_CLASSES.lamp} mt-2`}>
          {text.addUnit}
        </Link>
      </div>
      <UnitKitchen
        appliances={[]}
        slotCount={5}
        className="relative mt-10 w-[300px] self-end text-[#2f6a5a]"
      />
      <div className="relative h-1.5 bg-wood" />
    </section>
  );
}
