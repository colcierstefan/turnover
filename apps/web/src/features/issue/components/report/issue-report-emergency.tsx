import { ISSUE_REPORT_TEXT } from "@turnover/core/issue/constants/issue-report-text.constants";
import {
  EMERGENCY_PHONE_NUMBER,
  type EmergencyType,
  type ReporterLanguage,
} from "@turnover/core/issue/constants/issue.constants";

export default function IssueReportEmergency({
  reportTitle,
  language,
  emergencyType,
  contactPhone,
}: Readonly<{
  reportTitle: string;
  language: ReporterLanguage;
  emergencyType: EmergencyType;
  contactPhone: string | null;
}>) {
  const text = ISSUE_REPORT_TEXT[language];
  const emergency = text.emergencies[emergencyType];

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto bg-emergency text-white">
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col gap-5 px-5 pt-5 pb-7">
        <h1 className="text-sm font-semibold text-emergency-tint">
          {reportTitle}
        </h1>
        <div className="flex flex-col gap-2.5">
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01" />
          </svg>
          <h2 className="text-[32px] leading-[38px] font-bold tracking-tight">
            {emergency.title}
          </h2>
          <p className="text-[17px] leading-[25px] text-emergency-tint">
            {text.emergencyIntro}
          </p>
        </div>
        <ol className="flex flex-col gap-2">
          {emergency.steps.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-3 rounded-2xl bg-white/12 px-3.5 py-3 text-base leading-[22px] font-medium"
            >
              <span
                aria-hidden="true"
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-emergency-text"
              >
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-auto flex flex-col gap-2.5">
          {contactPhone && (
            <a
              href={`tel:${contactPhone.replace(/\s/g, "")}`}
              className="flex min-h-15 items-center justify-center gap-2.5 rounded-2xl bg-white px-5 text-center text-[17px] font-bold text-emergency-text"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="shrink-0"
              >
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
              </svg>
              <span>
                {text.callHost}:{" "}
                <span className="whitespace-nowrap">{contactPhone}</span>
              </span>
            </a>
          )}
          <a
            href={`tel:${EMERGENCY_PHONE_NUMBER}`}
            className="flex min-h-13 items-center justify-center rounded-2xl border-2 border-white px-5 text-center text-base font-semibold"
          >
            {text.callEmergency}
          </a>
        </div>
      </div>
    </div>
  );
}
