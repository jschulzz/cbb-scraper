import type { StatSet } from "./parsers/utils";

// scripts/mapper.ts
export const mapWebStatsToPrisma = (stats: StatSet) => {
  return {
    field_goal_attempts: stats.fga,
    minutes: stats.minutes,
    field_goals_made: stats.fg,
    two_point_attempts: stats.fg2a,
    two_point_makes: stats.fg2m,
    three_point_attempts: stats.fg3a,
    three_point_makes: stats.fg3m,
    free_throws_attempted: stats.fta,
    free_throw_makes: stats.ftm,
    offensive_rebounds: stats.orb,
    defensive_rebounds: stats.drb,
    total_rebounds: stats.trb,
    assists: stats.ast,
    steals: stats.stl,
    blocks: stats.blk,
    turnovers: stats.tov,
    personal_fouls: stats.pf,
    points: stats.pts,
  };
};
