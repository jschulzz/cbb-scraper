// scripts/mapper.ts
export const mapWebStatsToPrisma = (stats: any) => {
  return {
    field_goal_attempts: stats.fga,
    field_goals_made: stats.fgm,
    two_point_attempts: stats.p2a || stats.two_point_attempts || 0,
    two_point_makes: stats.p2m || stats.two_point_makes || 0,
    three_point_attempts: stats.p3a || stats.three_point_attempts || 0,
    three_point_makes: stats.p3m || stats.three_point_makes || 0,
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
