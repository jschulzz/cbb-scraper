import type { Cheerio } from "cheerio";

export type Stat =
  | "fg"
  | "fga"
  | "fg2m"
  | "fg2a"
  | "fg3m"
  | "fg3a"
  | "ftm"
  | "fta"
  | "orb"
  | "drb"
  | "trb"
  | "ast"
  | "stl"
  | "blk"
  | "tov"
  | "pf"
  | "pts"
  | "minutes";
export type StatSet = {
  [key in Stat]?: number;
};

export const otherStatNames: { [key in Stat]?: string[] } = {
  fg: ["fgm"],
  fg2m: ["fg2"],
  fg3m: ["fg3"],
  ftm: ["ft"],
  minutes: ["mp"],
};

export const scrapeStatRow = (row: Cheerio<any>) => {
  const results: StatSet = {
    fg: 0,
    fga: 0,
    fg2m: 0,
    fg2a: 0,
    fg3m: 0,
    fg3a: 0,
    ftm: 0,
    fta: 0,
    orb: 0,
    drb: 0,
    trb: 0,
    ast: 0,
    stl: 0,
    blk: 0,
    tov: 0,
    pf: 0,
    pts: 0,
    minutes: 0,
  };
  Object.keys(results).forEach((key) => {
    // Sports-Ref uses different data-stat names for boxscores vs season totals
    const statKeyOptions = [
      key,
      ...(otherStatNames[key as Stat] || []),
      `${key}_per_g`,
    ];
    statKeyOptions.forEach((webKey) => {
      const val = row.find(`td[data-stat=${webKey}]`).text().trim();
      if (val) {
        results[key as Stat] = parseFloat(val) || 0;
      }
    });
  });
  return results;
};
