-- CreateTable
CREATE TABLE "ScrapeSnapshot" (
    "id" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pending" INTEGER NOT NULL,
    "completed" INTEGER NOT NULL,
    "failed" INTEGER NOT NULL,
    "processing" INTEGER NOT NULL,

    CONSTRAINT "ScrapeSnapshot_pkey" PRIMARY KEY ("id")
);
