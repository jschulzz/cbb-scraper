/*
  Warnings:

  - You are about to drop the column `opponent_id` on the `PlayerPerformance` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "PlayerPerformance" DROP COLUMN "opponent_id",
ADD COLUMN     "teamId" TEXT;
