import type {
  EmergencyType,
  IssueCategory,
  IssueStatus,
  WarrantyStatus,
} from "@turnover/core/issue/constants/issue.constants";
import { toIsoDate } from "@turnover/core/utils/date.utils";

type OpenIssue = Readonly<{
  emergencyType: EmergencyType | null;
  status: IssueStatus;
  category: IssueCategory | null;
  scheduledFor: Date | null;
  scheduledTime: string | null;
  appliance: Readonly<{ warrantyStatus: WarrantyStatus }> | null;
}>;

export type IssueNextStep =
  | "CONFIRM_FIX"
  | "WAIT_FOR_VISIT"
  | "SET_VISIT"
  | "DIAGNOSE"
  | "SEE_WARRANTY_STEPS"
  | "SEE_STEPS"
  | "MESSAGE_HANDYMAN";

export const groupIssuesForToday = <Issue extends OpenIssue>(
  issues: ReadonlyArray<Issue>,
  today: string,
) => {
  const withNextStep = issues.map((issue) => ({
    ...issue,
    nextStep: getIssueNextStep(issue, today),
  }));
  const isArranged = (issue: (typeof withNextStep)[number]) =>
    issue.nextStep === "WAIT_FOR_VISIT";
  const others = withNextStep.filter((issue) => !issue.emergencyType);
  return {
    emergencies: withNextStep.filter((issue) => issue.emergencyType),
    needsManager: others.filter((issue) => !isArranged(issue)),
    arranged: others.filter(isArranged).sort(compareVisits),
  };
};

export const findNextVisit = <
  Issue extends OpenIssue & Readonly<{ handymanId: string | null }>,
>(
  issues: ReadonlyArray<Issue>,
  today: string,
) =>
  issues
    .filter(
      (issue) =>
        issue.handymanId && getIssueNextStep(issue, today) === "WAIT_FOR_VISIT",
    )
    .sort(compareVisits)
    .at(0) ?? null;

export const getIssueNextStep = (
  issue: OpenIssue,
  today: string,
): IssueNextStep => {
  if (issue.status === "SCHEDULED" && issue.scheduledFor) {
    return toIsoDate(issue.scheduledFor) < today
      ? "CONFIRM_FIX"
      : "WAIT_FOR_VISIT";
  }
  if (issue.status === "CONTACTED") return "SET_VISIT";
  if (!issue.category) return "DIAGNOSE";
  if (issue.emergencyType) return "MESSAGE_HANDYMAN";
  if (issue.appliance?.warrantyStatus === "UNDER_WARRANTY") {
    return "SEE_WARRANTY_STEPS";
  }
  return issue.category === "REPAIR" ? "MESSAGE_HANDYMAN" : "SEE_STEPS";
};

const compareVisits = (first: OpenIssue, second: OpenIssue) =>
  getVisitSortKey(first).localeCompare(getVisitSortKey(second));

const getVisitSortKey = (issue: OpenIssue) =>
  `${issue.scheduledFor && toIsoDate(issue.scheduledFor)} ${issue.scheduledTime ?? ""}`;
