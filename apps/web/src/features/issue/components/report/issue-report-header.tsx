import type { ReactNode, Ref } from "react";

import Lamplight from "@/components/lamplight";
import PlantDrawing from "@/components/plant-drawing";

export default function IssueReportHeader({
  place,
  title,
  intro,
  titleRef,
  languageSwitch,
}: Readonly<{
  place: string;
  title: string;
  intro: string;
  titleRef?: Ref<HTMLHeadingElement>;
  languageSwitch?: ReactNode;
}>) {
  return (
    <header className="relative overflow-hidden bg-accent text-white">
      {/* iOS Safari colours its status bar from a fixed element at the top edge. */}
      <div className="fixed inset-x-0 top-0 h-2 bg-accent" />
      <div className="relative mx-auto flex min-h-56 w-full max-w-md flex-col px-4 pt-3 pb-5">
        <Lamplight className="-top-5 -right-10 size-75" />
        <svg
          viewBox="0 0 56 112"
          fill="none"
          aria-hidden="true"
          className="absolute top-13 right-6 h-23 w-11.5"
        >
          <path d="M28 0v84" stroke="#0a2a23" strokeWidth="2.5" />
          <path d="M0 112a28 28 0 0 1 56 0z" fill="#f0a35c" />
          <path
            d="M34 85a28 28 0 0 1 22 27H40a40 40 0 0 0-6-27z"
            fill="#d98640"
          />
        </svg>
        <svg
          viewBox="0 0 108 102"
          fill="none"
          aria-hidden="true"
          className="absolute right-21 bottom-0 h-17 w-18"
        >
          <path
            d="M66 40c34-6 46 18 38 52"
            stroke="#24332f"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path d="M22 58L4 44l4-8 22 10z" fill="#c3d0d3" />
          <path d="M28 34h42l12 66H16z" fill="#dfe7ea" />
          <path d="M58 34h12l12 66H62z" fill="#b6c4c8" />
          <path d="M30 34a19 12 0 0 1 38 0z" fill="#8d9ca4" />
          <circle cx="49" cy="20" r="5" fill="#24332f" />
          <path
            d="M34 46l-6 40"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
        <PlantDrawing className="absolute right-2 bottom-0 size-19" />
        <div className="relative flex min-h-12 items-center justify-between gap-3">
          <p className="line-clamp-2 min-w-0 text-base font-semibold wrap-anywhere">
            {place}
          </p>
          {languageSwitch}
        </div>
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="relative mt-3 mr-18 text-headline text-balance outline-none"
        >
          {title}
        </h1>
        <p className="relative mt-2.5 mr-41 text-[15px] leading-5 text-accent-muted">
          {intro}
        </p>
      </div>
    </header>
  );
}
