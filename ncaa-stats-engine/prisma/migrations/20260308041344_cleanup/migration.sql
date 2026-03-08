/*
  Warnings:

  - You are about to drop the `Performance` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Performance" DROP CONSTRAINT "Performance_game_id_fkey";

-- DropForeignKey
ALTER TABLE "Performance" DROP CONSTRAINT "Performance_player_id_fkey";

-- DropForeignKey
ALTER TABLE "Performance" DROP CONSTRAINT "Performance_team_id_fkey";

-- DropTable
DROP TABLE "Performance";

-- CreateTable
CREATE TABLE "PlayerPerformance" (
    "id" TEXT NOT NULL,
    "opponent_id" TEXT NOT NULL,
    "minutes" INTEGER,
    "started" BOOLEAN NOT NULL DEFAULT false,
    "player_id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "game_id" TEXT NOT NULL,
    "field_goal_attempts" INTEGER NOT NULL DEFAULT 0,
    "field_goals_made" INTEGER NOT NULL DEFAULT 0,
    "two_point_attempts" INTEGER NOT NULL DEFAULT 0,
    "two_point_makes" INTEGER NOT NULL DEFAULT 0,
    "three_point_attempts" INTEGER NOT NULL DEFAULT 0,
    "three_point_makes" INTEGER NOT NULL DEFAULT 0,
    "free_throws_attempted" INTEGER NOT NULL DEFAULT 0,
    "free_throw_makes" INTEGER NOT NULL DEFAULT 0,
    "offensive_rebounds" INTEGER NOT NULL DEFAULT 0,
    "defensive_rebounds" INTEGER NOT NULL DEFAULT 0,
    "total_rebounds" INTEGER NOT NULL DEFAULT 0,
    "assists" INTEGER NOT NULL DEFAULT 0,
    "steals" INTEGER NOT NULL DEFAULT 0,
    "blocks" INTEGER NOT NULL DEFAULT 0,
    "turnovers" INTEGER NOT NULL DEFAULT 0,
    "personal_fouls" INTEGER NOT NULL DEFAULT 0,
    "points" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PlayerPerformance_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "PlayerPerformance" ADD CONSTRAINT "PlayerPerformance_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "Player"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlayerPerformance" ADD CONSTRAINT "PlayerPerformance_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlayerPerformance" ADD CONSTRAINT "PlayerPerformance_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "Game"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
