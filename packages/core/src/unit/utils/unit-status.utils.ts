import type {
  EmergencyType,
  IssueStatus,
} from "@turnover/core/issue/constants/issue.constants";
import { toIsoDate } from "@turnover/core/utils/date.utils";

type OpenIssue = Readonly<{
  unitId: string;
  applianceId: string | null;
  emergencyType: EmergencyType | null;
  status: IssueStatus;
  scheduledFor: Date | null;
  scheduledTime: string | null;
  diagnosis: Readonly<{ problemTitle: string | null }> | null;
}>;

export type UnitStatus =
  | Readonly<{ kind: "EMERGENCY"; emergencyType: EmergencyType }>
  | Readonly<{ kind: "VISIT_PASSED"; applianceId: string | null }>
  | Readonly<{
      kind: "OPEN_ISSUE";
      applianceId: string | null;
      problemTitle: string | null;
    }>
  | Readonly<{ kind: "OPEN_ISSUES"; count: number }>
  | Readonly<{
      kind: "VISIT_COMING";
      applianceId: string | null;
      scheduledFor: Date;
      scheduledTime: string | null;
    }>
  | Readonly<{ kind: "ALL_QUIET" }>;

const URGENCY: Record<UnitStatus["kind"], number> = {
  EMERGENCY: 0,
  VISIT_PASSED: 1,
  OPEN_ISSUE: 2,
  OPEN_ISSUES: 2,
  VISIT_COMING: 3,
  ALL_QUIET: 4,
};

export const listUnitsByUrgency = <Unit extends Readonly<{ id: string }>>(
  units: ReadonlyArray<Unit>,
  openIssues: ReadonlyArray<OpenIssue>,
  today: string,
) =>
  units
    .map((unit) => ({
      ...unit,
      status: getUnitStatus(
        openIssues.filter((issue) => issue.unitId === unit.id),
        today,
      ),
    }))
    .sort(
      (first, second) =>
        URGENCY[first.status.kind] - URGENCY[second.status.kind],
    );

const getUnitStatus = (
  issues: ReadonlyArray<OpenIssue>,
  today: string,
): UnitStatus => {
  for (const { emergencyType } of issues) {
    if (emergencyType) return { kind: "EMERGENCY", emergencyType };
  }

  const visits = issues
    .flatMap(({ applianceId, status, scheduledFor, scheduledTime }) =>
      status === "SCHEDULED" && scheduledFor
        ? [{ applianceId, scheduledFor, scheduledTime }]
        : [],
    )
    .sort((first, second) =>
      getVisitSortKey(first).localeCompare(getVisitSortKey(second)),
    );
  const [firstVisit] = visits;
  if (firstVisit && toIsoDate(firstVisit.scheduledFor) < today) {
    return { kind: "VISIT_PASSED", applianceId: firstVisit.applianceId };
  }

  if (issues.length > visits.length) {
    return issues.length === 1
      ? {
          kind: "OPEN_ISSUE",
          applianceId: issues[0].applianceId,
          problemTitle: issues[0].diagnosis?.problemTitle ?? null,
        }
      : { kind: "OPEN_ISSUES", count: issues.length };
  }

  return firstVisit
    ? { kind: "VISIT_COMING", ...firstVisit }
    : { kind: "ALL_QUIET" };
};

const getVisitSortKey = (
  visit: Readonly<{ scheduledFor: Date; scheduledTime: string | null }>,
) => `${toIsoDate(visit.scheduledFor)} ${visit.scheduledTime ?? ""}`;
