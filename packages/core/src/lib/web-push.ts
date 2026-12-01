import "server-only";

import { sendNotification, setVapidDetails } from "web-push";

import env from "@turnover/core/config/env.config";

setVapidDetails(
  env.webPush.subject,
  env.webPush.publicKey,
  env.webPush.privateKey,
);

export { sendNotification };
