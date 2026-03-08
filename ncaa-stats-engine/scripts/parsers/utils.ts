export const scrapeStatRow = (row: any, isBoxScore: boolean) => {
  const keys = [
    "fgm",
    "fga",
    "fg2m",
    "fg2a",
    "fg3m",
    "fg3a",
    "ftm",
    "fta",
    "orb",
    "drb",
    "trb",
    "ast",
    "stl",
    "blk",
    "tov",
    "pf",
    "pts",
  ];

  const results: any = {};
  keys.forEach((key) => {
    // Sports-Ref uses different data-stat names for boxscores vs season totals
    const webStat = isBoxScore ? key : `${key}_per_g`;
    results[key] =
      parseFloat(row.find(`td[data-stat=${webStat}]`).text().trim()) || 0;
  });
  return results;
};
