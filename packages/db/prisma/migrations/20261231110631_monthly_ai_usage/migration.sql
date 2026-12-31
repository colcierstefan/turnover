-- CreateEnum
CREATE TYPE "AiUsageKind" AS ENUM ('CHAT', 'DIAGNOSIS', 'OTHER');

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "isReadingSkipped" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "AiUsage" (
    "organizationId" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "kind" "AiUsageKind" NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "AiUsage_pkey" PRIMARY KEY ("organizationId","month","kind")
);

-- AddForeignKey
ALTER TABLE "AiUsage" ADD CONSTRAINT "AiUsage_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
