import type {
  EmergencyType,
  IssueResolution,
  ReporterRole,
} from "@turnover/core/issue/constants/issue.constants";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import Card from "@/components/card";
import StatusChip from "@/components/status-chip";
import IssueStepList from "@/features/issue/components/issue/issue-step-list";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

const SECTION_LABEL_CLASS =
  "text-xs font-semibold tracking-wider text-muted uppercase";

export default function IssueReporterDetails({
  issue,
  language,
}: Readonly<{
  issue: Readonly<{
    id: string;
    unitId: string;
    description: string;
    reporterRole: ReporterRole;
    reporterName: string | null;
    emergencyType: EmergencyType | null;
    resolution: IssueResolution | null;
    createdAt: Date;
    photos: ReadonlyArray<{ id: string }>;
    followUps: ReadonlyArray<{
      id: string;
      question: string;
      answer: string | null;
    }>;
    selfHelpTips: ReadonlyArray<string> | null;
  }>;
  language: UserLanguage;
}>) {
  const { locale, issues: listText, issue: text } = MANAGER_TEXT[language];
  const createdAtFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Bucharest",
  });

  return (
    <Card>
      {issue.emergencyType && (
        <span className="self-start">
          <StatusChip tone="emergency">
            {listText.emergency(listText.emergencyTypes[issue.emergencyType])}
          </StatusChip>
        </span>
      )}
      <p className="text-[15px] leading-[22px] whitespace-pre-line">
        {issue.description}
      </p>
      <p className="text-[13px] leading-[18px] text-muted">
        {[listText.reporterRoles[issue.reporterRole], issue.reporterName]
          .filter(Boolean)
          .join(", ")}{" "}
        · {createdAtFormat.format(issue.createdAt)}
      </p>
      {issue.photos.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className={SECTION_LABEL_CLASS}>{text.photosTitle}</h3>
          <div className="grid grid-cols-3 gap-2">
            {issue.photos.map((photo, index) => (
              <a
                key={photo.id}
                href={`/units/${issue.unitId}/issues/${issue.id}/photos/${photo.id}`}
                target="_blank"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- private file streamed by our own route */}
                <img
                  src={`/units/${issue.unitId}/issues/${issue.id}/photos/${photo.id}`}
                  alt={text.photoAlt(index + 1)}
                  className="aspect-square w-full rounded-xl bg-surface-muted object-cover"
                />
              </a>
            ))}
          </div>
        </div>
      )}
      {issue.followUps.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className={SECTION_LABEL_CLASS}>{text.followUpsTitle}</h3>
          <dl className="flex flex-col gap-2 text-sm">
            {issue.followUps.map((followUp) => (
              <div key={followUp.id}>
                <dt className="text-muted">{followUp.question}</dt>
                <dd>{followUp.answer || text.noAnswer}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {issue.selfHelpTips && issue.selfHelpTips.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className={SECTION_LABEL_CLASS}>{text.tipsTitle}</h3>
          <IssueStepList steps={issue.selfHelpTips} />
          {issue.resolution === "FIXED_BY_REPORTER" && (
            <p className="text-sm font-semibold text-accent-strong">
              {text.fixedByReporter}
            </p>
          )}
        </div>
      )}
    </Card>
  );
}
