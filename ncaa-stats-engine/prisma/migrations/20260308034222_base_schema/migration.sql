-- CreateTable
CREATE TABLE "Team" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "link" TEXT,
    "scraped" TIMESTAMP(3),
    "conference" TEXT,
    "logo_url" TEXT,
    "mascot" TEXT,
    "wins" INTEGER NOT NULL DEFAULT 0,
    "losses" INTEGER NOT NULL DEFAULT 0,
    "strength_of_schedule" DOUBLE PRECISION,
    "offensive_rating" DOUBLE PRECISION,
    "defensive_rating" DOUBLE PRECISION,
    "points_allowed" DOUBLE PRECISION,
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

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Player" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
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

    CONSTRAINT "Player_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Performance" (
    "id" TEXT NOT NULL,
    "player_id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "opponent_id" TEXT NOT NULL,
    "minutes" INTEGER,
    "started" BOOLEAN NOT NULL DEFAULT false,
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
    "game_id" TEXT,

    CONSTRAINT "Performance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Game" (
    "id" TEXT NOT NULL,
    "link" TEXT,
    "date" TIMESTAMP(3),
    "scraped" TIMESTAMP(3),
    "home_team_id" TEXT NOT NULL,
    "away_team_id" TEXT NOT NULL,

    CONSTRAINT "Game_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeamPerformance" (
    "id" TEXT NOT NULL,
    "game_id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "win" BOOLEAN NOT NULL,
    "home" BOOLEAN NOT NULL,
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

    CONSTRAINT "TeamPerformance_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Player" ADD CONSTRAINT "Player_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Performance" ADD CONSTRAINT "Performance_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "Player"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Performance" ADD CONSTRAINT "Performance_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Performance" ADD CONSTRAINT "Performance_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "Game"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Game" ADD CONSTRAINT "Game_home_team_id_fkey" FOREIGN KEY ("home_team_id") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Game" ADD CONSTRAINT "Game_away_team_id_fkey" FOREIGN KEY ("away_team_id") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamPerformance" ADD CONSTRAINT "TeamPerformance_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "Game"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamPerformance" ADD CONSTRAINT "TeamPerformance_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
