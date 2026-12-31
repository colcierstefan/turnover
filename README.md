# Turnover

Mobile-first web app for short-term rental hosts and property managers in Romania. It keeps every appliance per unit, takes issue reports from guests and cleaners, diagnoses them with AI, estimates repair and replacement costs, and drafts a Romanian message to the manager's handyman that opens in WhatsApp.

## Tech Stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- Prisma 7 with PostgreSQL (Docker locally)
- Auth0 for manager login
- Gemini on Vertex AI through the AI SDK (`ai`, `@ai-sdk/google-vertex`), Zod structured outputs
- Mastra for the issue chat agent, streamed to the page with `@mastra/ai-sdk` and `@ai-sdk/react`
- Langfuse for tracing (OpenTelemetry)
- Web Push (`web-push`, VAPID) for manager notifications, with a hand-written service worker
- Vitest, ESLint, Prettier

## Structure

A pnpm workspace. Every command runs from the repo root.

| Package          | Folder          | Holds                                                                    |
| ---------------- | --------------- | ------------------------------------------------------------------------ |
| `@turnover/web`  | `apps/web`      | Next.js routes, components, hooks, server actions                        |
| `@turnover/core` | `packages/core` | Services, repositories, schemas, model calls, evals, tests, clients, env |
| `@turnover/db`   | `packages/db`   | Prisma schema, migrations and generated client                           |

`web` depends on `core`, `core` depends on `db`; `web` cannot import Prisma. One `.env` at the root serves all three.

## Prerequisites

- Node.js 22 and pnpm 10
- Docker
- gcloud CLI, logged in with Application Default Credentials for the Vertex calls:

```bash
gcloud auth application-default login
gcloud auth application-default set-quota-project <project-id>
```

- An Auth0 Regular Web Application with:
  - Allowed Callback URLs: `http://localhost:3000/auth/callback`
  - Allowed Logout URLs: `http://localhost:3000`
- A Langfuse project (EU region) and its API keys

## Run It

```bash
# 1. Install dependencies (also generates the Prisma client)
pnpm install

# 2. Copy the root env file and fill in the Auth0, Google Cloud and Langfuse values
cp .env.example .env

# 3. Start Postgres
docker compose up -d

# 4. Apply the migrations
pnpm db:migrate

# 5. Start the app on http://localhost:3000
pnpm dev
```

`AUTH0_SECRET` is any random 32-byte value: `openssl rand -hex 32`.

Push notifications need a VAPID key pair in `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`, generated once with:

```bash
pnpm --filter @turnover/core exec web-push generate-vapid-keys
```

The `AI_*_MONTHLY_LIMIT` variables cap AI use per organization and calendar month (Europe/Bucharest). They count actions, and 0 turns a feature off:

| Variable                     | Counts                                                                                      | Default in `.env.example` |
| ---------------------------- | ------------------------------------------------------------------------------------------- | ------------------------- |
| `AI_CHAT_MONTHLY_LIMIT`      | Chat answers                                                                                | 400                       |
| `AI_DIAGNOSIS_MONTHLY_LIMIT` | Diagnoses, including "Diagnose again"                                                       | 50                        |
| `AI_OTHER_MONTHLY_LIMIT`     | Handyman drafts and translations, label and invoice reading and issue summaries, all shared | 200                       |

The emergency check on guest reports is never counted or stopped.

`VAPID_SUBJECT` is a contact address for the push services, as `mailto:you@example.com`. Notifications need a secure context: `http://localhost:3000` on the Mac, or an HTTPS tunnel for a phone.

## Available Scripts

| Script                                    | What it does                                                                                             |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                                | Next.js dev server                                                                                       |
| `pnpm build` / `pnpm start`               | Production build and server                                                                              |
| `pnpm lint`                               | ESLint                                                                                                   |
| `pnpm type-check`                         | TypeScript without emitting                                                                              |
| `pnpm format` / `format:fix`              | Prettier check / write                                                                                   |
| `pnpm test`                               | Vitest tests (never calls a model; the AI limit tests need the local Postgres running)                   |
| `pnpm db:migrate:create --name`           | Create a migration without applying it                                                                   |
| `pnpm db:migrate`                         | Apply migrations                                                                                         |
| `pnpm deploy:migrate`                     | Apply migrations to the hosted database                                                                  |
| `pnpm deploy:app`                         | Build the image on Google Cloud and deploy it to Cloud Run                                               |
| `pnpm check:vertex`                       | One plain and one search-grounded Vertex call, traced to Langfuse                                        |
| `pnpm evals:label-extraction`             | Label extraction evals against Vertex (`--limit N`, `--only id,id`)                                      |
| `pnpm evals:invoice-extraction`           | Invoice extraction evals against Vertex (`--limit N`, `--only id,id`)                                    |
| `pnpm evals:report-triage`                | Report triage evals against Vertex (`--limit N`, `--only id,id`)                                         |
| `pnpm evals:self-help-tips`               | Self-help tips evals against Vertex (`--limit N`, `--only id,id`)                                        |
| `pnpm evals:issue-diagnosis`              | Issue diagnosis evals against Vertex, fields and real prices (`--limit N`, `--only id,id`)               |
| `pnpm evals:handyman-message-draft`       | Handyman message draft evals against Vertex (`--limit N`, `--only id,id`)                                |
| `pnpm evals:handyman-message-translation` | Handyman message translation evals against Vertex (`--limit N`, `--only id,id`)                          |
| `pnpm evals:issue-summary`                | Issue summary evals against Vertex (`--limit N`, `--only id,id`)                                         |
| `pnpm evals:issue-chat`                   | Issue chat agent evals on a seeded test organization in the local database (`--limit N`, `--only id,id`) |

## Deployment

The app runs as one container on Cloud Run with a Neon Postgres database. `Dockerfile` builds the Next.js standalone output. To release, run both commands from an up-to-date `main`:

```bash
pnpm deploy:migrate
pnpm deploy:app
```

`deploy:app` uploads the working tree without the files in `.dockerignore`, builds it with Cloud Build and switches the service to the new version. The service keeps its settings between deploys, so they are set once, on the first one:

```bash
gcloud run deploy turnover --source . --region=europe-west1 --project=<project-id> \
  --service-account=turnover-app@<project-id>.iam.gserviceaccount.com \
  --allow-unauthenticated --no-cpu-throttling --max-instances=1 --cpu=1 --memory=1Gi \
  --set-env-vars=<every variable in .env.example that is not a secret> \
  --set-secrets=DATABASE_URL=database-url:latest,AUTH0_CLIENT_SECRET=auth0-client-secret:latest,AUTH0_SECRET=auth0-secret:latest,LANGFUSE_SECRET_KEY=langfuse-secret-key:latest,VAPID_PRIVATE_KEY=vapid-private-key:latest
```

A release that adds a variable to `.env.example` must set it in the same deploy, because the app does not start without it:

```bash
pnpm deploy:app --update-env-vars=AI_CHAT_MONTHLY_LIMIT=400,AI_DIAGNOSIS_MONTHLY_LIMIT=50,AI_OTHER_MONTHLY_LIMIT=200
```

To change a variable without a release:

```bash
gcloud run services update turnover --region=europe-west1 --project=<project-id> --update-env-vars=AI_CHAT_MONTHLY_LIMIT=600
```

- `--no-cpu-throttling` keeps the CPU on after a response. The diagnosis of a guest report runs then, in `after()`.
- `database-url` holds Neon's direct connection string, not the pooled one, because the migrations use it too.
- `turnover-app` needs `roles/aiplatform.user` on the project, `roles/storage.objectUser` on the bucket and `roles/secretmanager.secretAccessor` on each secret.
- The service address goes into `APP_BASE_URL` and into the Auth0 application: `<address>/auth/callback` as a callback URL and `<address>` as a logout URL.

To go back to an earlier version, pick it under Revisions in the Cloud Run console. That does not undo a migration.
