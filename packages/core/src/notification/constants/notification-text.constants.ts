import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

type NotificationText = {
  newIssueTitle: (unitName: string) => string;
  emergencyTitle: (unitName: string) => string;
  likelyCause: string;
};

export const NOTIFICATION_TEXT: Record<UserLanguage, NotificationText> = {
  EN: {
    newIssueTitle: (unitName) => `${unitName}: new issue`,
    emergencyTitle: (unitName) => `Emergency: ${unitName}`,
    likelyCause: "Likely cause",
  },
  RO: {
    newIssueTitle: (unitName) => `${unitName}: problemă nouă`,
    emergencyTitle: (unitName) => `Urgență: ${unitName}`,
    likelyCause: "Cauza probabilă",
  },
};
