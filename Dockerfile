FROM node:22-slim AS build
WORKDIR /app
RUN corepack enable
COPY . .
# Placeholders: importing the env schema validates it. Cloud Run sets the real values.
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build \
    AUTH0_DOMAIN=build.invalid \
    AUTH0_CLIENT_ID=build \
    AUTH0_CLIENT_SECRET=build \
    AUTH0_SECRET=0000000000000000000000000000000000000000000000000000000000000000 \
    APP_BASE_URL=https://build.invalid \
    GOOGLE_CLOUD_PROJECT=build \
    GOOGLE_CLOUD_LOCATION=eu \
    GEMINI_MODEL_ID=build \
    GOOGLE_CLOUD_STORAGE_BUCKET=build \
    AI_CHAT_MONTHLY_LIMIT=1 \
    AI_DIAGNOSIS_MONTHLY_LIMIT=1 \
    AI_OTHER_MONTHLY_LIMIT=1 \
    LANGFUSE_PUBLIC_KEY=build \
    LANGFUSE_SECRET_KEY=build \
    LANGFUSE_BASE_URL=https://build.invalid \
    VAPID_PUBLIC_KEY=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA \
    VAPID_PRIVATE_KEY=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA \
    VAPID_SUBJECT=mailto:build@build.invalid
RUN pnpm install --frozen-lockfile
RUN pnpm build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /app/apps/web/public ./apps/web/public
USER node
CMD ["node", "apps/web/server.js"]
