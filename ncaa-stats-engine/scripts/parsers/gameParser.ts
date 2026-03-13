// scripts/parsers/gameParser.ts
import { load } from "cheerio";
import { db } from "../../src/server/db";
import { mapWebStatsToPrisma } from "../mapper";
import { scrapeStatRow } from "./utils";

export const parseGamePage = async (html: string, url: string) => {
  console.log(`Parsing game page: ${url}`);
  const $ = load(html);
  const dateStr = $("h1").text().trim().split("Score (Men),")[1]?.trim();
  const gameDate = dateStr ? new Date(dateStr) : new Date();

  const teamIds = $("#inpage_nav ul li a")
    .map((i, el) => $(el).attr("href"))
    .toArray()
    .filter((href) => href.includes("box-score-basic"))
    .map((href) => href.split("box-score-basic-")[1] as string);

  console.log(teamIds);

  const homeTeamId = (teamIds.find((id) => url.includes(id)) ||
    teamIds[1]) as string;
  const awayTeamId = teamIds.find((id) => id !== homeTeamId) as string;

  await db.team.upsert({
    where: { id: homeTeamId },
    update: {},
    create: {
      id: homeTeamId,
      name: homeTeamId,
      year: 2026,
      link: `https://www.sports-reference.com/cbb/schools/${homeTeamId}/2026.html`,
    },
  });
  await db.team.upsert({
    where: { id: awayTeamId },
    update: {},
    create: {
      id: awayTeamId,
      name: awayTeamId,
      year: 2026,
      link: `https://www.sports-reference.com/cbb/schools/${awayTeamId}/2026.html`,
    },
  });

  // 1. Create the Game Record first
  const game = await db.game.upsert({
    where: { id: url },
    update: { date: gameDate, scraped: new Date() },
    create: {
      id: url,
      link: url,
      date: gameDate,
      home_team_id: homeTeamId,
      away_team_id: awayTeamId,
    },
  });

  for (const teamId of teamIds) {
    console.log(`Processing team: ${teamId} (Home: ${teamId === homeTeamId})`);
    const isHome = teamId === homeTeamId;
    const box = $(`table#box-score-basic-${teamId}`);

    // Scrape Team Stats
    const rawTeamStats = scrapeStatRow($(box).find("tfoot tr"));
    await db.teamPerformance.upsert({
      where: {
        game_id_team_id: {
          game_id: game.id,
          team_id: teamId,
        },
      },
      create: {
        game_id: game.id,
        team_id: teamId,
        home: isHome,
        win: false, // Updated later
        ...mapWebStatsToPrisma(rawTeamStats),
      },
      update: {
        game_id: game.id,
        team_id: teamId,
        home: isHome,
        win: false, // Updated later
        ...mapWebStatsToPrisma(rawTeamStats),
      },
    });

    // Scrape Individual Player Performances
    const playerRows = $(box).find("tbody tr").toArray();
    for (const [idx, el] of playerRows.entries()) {
      const pId = $(el).find("th").attr("data-append-csv");
      if (!pId) continue;

      await db.player.upsert({
        where: { id: pId },
        update: {},
        create: {
          id: pId,
          name: $(el).find("th a").text(),
          team_id: teamId,
          //   link: `https://www.sports-reference.com/cbb/players/${pId}.html`,
        },
      });

      const pStats = scrapeStatRow($(el));
      console.log(pStats);
      await db.playerPerformance.upsert({
        where: {
          game_id_player_id: {
            game_id: game.id,
            player_id: pId,
          },
        },
        update: {
          id: `${game.id}-${pId}`,
          game_id: game.id,
          player_id: pId,
          team_id: teamId,
          started: idx <= 4,
          ...mapWebStatsToPrisma(pStats),
        },
        create: {
          id: `${game.id}-${pId}`,
          game_id: game.id,
          player_id: pId,
          team_id: teamId,
          started: idx <= 4,
          ...mapWebStatsToPrisma(pStats),
        },
      });
    }
  }
  const performances = await db.teamPerformance.findMany({
    where: {
      game_id: game.id,
    },
  });
  const winnerId = performances.find(
    (p) => p.points === Math.max(...performances.map((p) => p.points)),
  )?.team_id;
  await db.teamPerformance.update({
    where: {
      game_id_team_id: {
        game_id: game.id,
        team_id: winnerId as string,
      },
    },
    data: {
      win: true,
    },
  });
};
