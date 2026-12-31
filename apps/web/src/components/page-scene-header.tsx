import type { ReactNode } from "react";

import Lamplight from "@/components/lamplight";
import PageBackLink from "@/components/page-back-link";

const FLOOR_CLASSES = { thin: "h-1.5", deep: "h-6.5" };

export default function PageSceneHeader({
  back,
  floor,
  children,
}: Readonly<{
  back: { href: string; label: string };
  floor: keyof typeof FLOOR_CLASSES;
  children: ReactNode;
}>) {
  return (
    <header className="relative overflow-hidden bg-accent text-white">
      {/* iOS Safari colours its status bar from a fixed element at the top edge. */}
      <div className="fixed inset-x-0 top-0 h-2 bg-accent" />
      <div
        className={`absolute inset-x-0 bottom-0 bg-wood ${FLOOR_CLASSES[floor]}`}
      />
      <div className="relative mx-auto w-full max-w-md px-4 pt-2">
        <Lamplight className="-top-10 -right-24 size-105" />
        <div className="relative">
          <div className="flex h-12 items-center">
            <PageBackLink {...back} isOnAccent />
          </div>
          {children}
        </div>
      </div>
    </header>
  );
}
