import "server-only";

import { z } from "zod";

// Rejects an empty value, which would otherwise count as 0 and turn the feature off.
const monthlyLimitSchema = z.string().regex(/^\d+$/).transform(Number);

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  DATABASE_URL: z.url(),

  AUTH0_DOMAIN: z.string().min(1),
  AUTH0_CLIENT_ID: z.string().min(1),
  AUTH0_CLIENT_SECRET: z.string().min(1),
  AUTH0_SECRET: z.string().min(1),
  APP_BASE_URL: z.url(),

  GOOGLE_CLOUD_PROJECT: z.string().min(1),
  GOOGLE_CLOUD_LOCATION: z.string().min(1),
  GEMINI_MODEL_ID: z.string().min(1),
  GOOGLE_CLOUD_STORAGE_BUCKET: z.string().min(1),

  AI_CHAT_MONTHLY_LIMIT: monthlyLimitSchema,
  AI_DIAGNOSIS_MONTHLY_LIMIT: monthlyLimitSchema,
  AI_OTHER_MONTHLY_LIMIT: monthlyLimitSchema,

  LANGFUSE_PUBLIC_KEY: z.string().min(1),
  LANGFUSE_SECRET_KEY: z.string().min(1),
  LANGFUSE_BASE_URL: z.url(),

  VAPID_PUBLIC_KEY: z.string().min(1),
  VAPID_PRIVATE_KEY: z.string().min(1),
  VAPID_SUBJECT: z.string().min(1),
});

const variables = envSchema.parse(process.env);

const env = {
  nodeEnv: variables.NODE_ENV,
  app: {
    baseUrl: variables.APP_BASE_URL,
  },
  database: {
    url: variables.DATABASE_URL,
  },
  auth0: {
    domain: variables.AUTH0_DOMAIN,
    clientId: variables.AUTH0_CLIENT_ID,
    clientSecret: variables.AUTH0_CLIENT_SECRET,
    secret: variables.AUTH0_SECRET,
  },
  vertex: {
    project: variables.GOOGLE_CLOUD_PROJECT,
    location: variables.GOOGLE_CLOUD_LOCATION,
    modelId: variables.GEMINI_MODEL_ID,
  },
  aiMonthlyLimits: {
    chat: variables.AI_CHAT_MONTHLY_LIMIT,
    diagnosis: variables.AI_DIAGNOSIS_MONTHLY_LIMIT,
    other: variables.AI_OTHER_MONTHLY_LIMIT,
  },
  storage: {
    bucket: variables.GOOGLE_CLOUD_STORAGE_BUCKET,
  },
  langfuse: {
    publicKey: variables.LANGFUSE_PUBLIC_KEY,
    secretKey: variables.LANGFUSE_SECRET_KEY,
    baseUrl: variables.LANGFUSE_BASE_URL,
  },
  webPush: {
    publicKey: variables.VAPID_PUBLIC_KEY,
    privateKey: variables.VAPID_PRIVATE_KEY,
    subject: variables.VAPID_SUBJECT,
  },
};

export default env;
