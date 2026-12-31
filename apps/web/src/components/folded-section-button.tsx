"use client";

import { useEffect, useRef, type ComponentProps } from "react";

import Button from "@/components/button";

export default function FoldedSectionButton({
  sectionName,
  isOpenedOnLoad = false,
  ...props
}: Readonly<
  Omit<ComponentProps<typeof Button>, "type" | "onClick"> & {
    sectionName: string;
    isOpenedOnLoad?: boolean;
  }
>) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpenedOnLoad) openSection(buttonRef.current, sectionName);
  }, [isOpenedOnLoad, sectionName]);

  return (
    <Button
      {...props}
      ref={buttonRef}
      type="button"
      onClick={() => openSection(buttonRef.current, sectionName)}
    />
  );
}

// Pages the manager left stay in the document, so the section is looked up inside this button's own page.
const openSection = (button: HTMLButtonElement | null, sectionName: string) => {
  const section = button
    ?.closest("main")
    ?.querySelector<HTMLDetailsElement>(
      `details[data-section="${sectionName}"]`,
    );
  if (!section) return;
  section.open = true;
  section.scrollIntoView();
};
