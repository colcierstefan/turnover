import type { Ref } from "react";

import { ISSUE_REPORT_TEXT } from "@turnover/core/issue/constants/issue-report-text.constants";
import {
  EMERGENCY_PHONE_NUMBER,
  type EmergencyType,
  type ReporterLanguage,
} from "@turnover/core/issue/constants/issue.constants";

import IssueEmergencyDrawing from "@/features/issue/components/report/issue-emergency-drawing";

const PHONE_ICON = (
  <svg
    width="21"
    height="21"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="shrink-0"
  >
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
  </svg>
);

export default function IssueReportEmergency({
  unitName,
  language,
  emergencyType,
  contactPhone,
  titleRef,
}: Readonly<{
  unitName: string;
  language: ReporterLanguage;
  emergencyType: EmergencyType;
  contactPhone: string | null;
  titleRef: Ref<HTMLHeadingElement>;
}>) {
  const text = ISSUE_REPORT_TEXT[language];
  const emergency = text.emergencies[emergencyType];

  return (
    <main className="fixed inset-0 z-10 overflow-y-auto bg-emergency text-white">
      {/* iOS Safari colours its status bar from a fixed element at the top edge. */}
      <div className="fixed inset-x-0 top-0 h-2 bg-emergency" />
      {/* Sizes follow the screen height, so that steps and call buttons fit a small phone without scrolling. */}
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-5 pt-[clamp(12px,2.4dvh,20px)] [--drawing-size:clamp(80px,17dvh,144px)]">
        <div className="relative min-h-(--drawing-size) pr-[calc(var(--drawing-size)+8px)]">
          <IssueEmergencyDrawing
            emergencyType={emergencyType}
            className="absolute top-0 -right-1 size-(--drawing-size)"
          />
          <p className="line-clamp-2 text-base leading-5 font-semibold wrap-anywhere">
            {unitName}
          </p>
          <h1
            ref={titleRef}
            tabIndex={-1}
            className="mt-[clamp(6px,2dvh,20px)] text-[clamp(26px,4.75dvh,40px)] leading-none font-semibold tracking-[-0.035em] outline-none"
          >
            {emergency.title}
          </h1>
        </div>
        <p className="mt-[clamp(8px,1.8dvh,16px)] text-[clamp(15px,2.4dvh,17px)] leading-[1.4] text-emergency-tint">
          {text.emergencyIntro}
        </p>
        <ol role="list" className="mb-2 divide-y divide-emergency-raised">
          {emergency.steps.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-3.5 py-[clamp(6px,1.4dvh,12px)] text-[clamp(16px,2.5dvh,18px)] leading-[1.3] font-medium"
            >
              <span
                aria-hidden="true"
                className="w-5 shrink-0 text-[clamp(22px,3.4dvh,27px)] leading-none font-semibold text-lamp-light"
              >
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <div className="sticky bottom-0 mt-auto flex flex-col gap-2 bg-emergency pt-2 pb-[clamp(12px,2.4dvh,20px)]">
          {contactPhone && (
            <a
              href={`tel:${contactPhone.replace(/\s/g, "")}`}
              className="flex min-h-14.5 items-center justify-center gap-3 rounded-[14px] bg-white px-5 py-1.5 text-lg leading-6 font-semibold text-emergency"
            >
              {PHONE_ICON}
              <span className="flex flex-col">
                {text.callHost}
                <span className="text-base leading-5">{contactPhone}</span>
              </span>
            </a>
          )}
          <a
            href={`tel:${EMERGENCY_PHONE_NUMBER}`}
            className="flex min-h-14.5 items-center justify-center gap-3 rounded-[14px] bg-emergency-raised px-5 text-lg font-semibold"
          >
            {PHONE_ICON}
            {text.callEmergency}
          </a>
        </div>
      </div>
    </main>
  );
}
