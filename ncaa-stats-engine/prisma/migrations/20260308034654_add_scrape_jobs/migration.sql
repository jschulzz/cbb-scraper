-- CreateEnum
CREATE TYPE "EntityType" AS ENUM ('TEAM', 'PLAYER', 'GAME');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');

-- CreateTable
CREATE TABLE "ScrapeJob" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "entityType" "EntityType" NOT NULL,
    "status" "JobStatus" NOT NULL DEFAULT 'PENDING',
    "priority" INTEGER NOT NULL DEFAULT 0,
    "lastScraped" TIMESTAMP(3),
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScrapeJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ScrapeJob_url_key" ON "ScrapeJob"("url");

-- CreateIndex
CREATE INDEX "ScrapeJob_status_lastScraped_idx" ON "ScrapeJob"("status", "lastScraped");
