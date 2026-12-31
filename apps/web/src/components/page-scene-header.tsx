import type { ReactNode } from "react";

import Lamplight from "@/components/lamplight";
import PageBackLink from "@/components/page-back-link";

const FLOOR_CLASSES = { thin: "h-1.5", deep: "h-6.5" };
const TONE_CLASSES = {
  accent: { background: "bg-accent", panel: "bg-accent-panel" },
  emergency: { background: "bg-emergency", panel: "bg-emergency-raised" },
};

export default function PageSceneHeader({
  back,
  floor,
  tone = "accent",
  panel,
  children,
}: Readonly<{
  back: { href: string; label: string };
  floor?: keyof typeof FLOOR_CLASSES;
  tone?: keyof typeof TONE_CLASSES;
  panel?: ReactNode;
  children: ReactNode;
}>) {
  const { background, panel: panelBackground } = TONE_CLASSES[tone];

  return (
    <header className={`relative overflow-hidden text-white ${background}`}>
      {/* iOS Safari colours its status bar from a fixed element at the top edge. */}
      <div className={`fixed inset-x-0 top-0 h-2 ${background}`} />
      {floor && (
        <div
          className={`absolute inset-x-0 bottom-0 bg-wood ${FLOOR_CLASSES[floor]}`}
        />
      )}
      <div className="relative mx-auto w-full max-w-md px-4 pt-2">
        <Lamplight className="-top-10 -right-24 size-105" />
        <div className="relative">
          <div className="flex h-12 items-center">
            <PageBackLink {...back} tone={tone} />
          </div>
          {children}
        </div>
      </div>
      {panel && (
        <div className={`relative ${panelBackground}`}>
          <div className="mx-auto w-full max-w-md px-4 pt-3.5 pb-4.5">
            {panel}
          </div>
        </div>
      )}
    </header>
  );
}
