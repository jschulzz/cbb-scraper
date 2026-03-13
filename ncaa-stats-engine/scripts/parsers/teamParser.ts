import { load } from "cheerio";
import { db } from "../../src/server/db";
import { mapWebStatsToPrisma } from "../mapper";
import { scrapeStatRow } from "./utils";

export const parseTeamPage = async (
  html: string,
  url: string,
  scrapedAt: Date,
) => {
  const $ = load(html);

  // Extracting IDs and Metadata
  const school_id = url.split("/")[5] as string; // e.g., "duke"
  const logo_url = $("img.teamlogo").attr("src");
  const full_name = $("img.teamlogo").attr("alt")?.slice(0, -5).trim();

  // Parse the summary paragraph for SRS, SOS, ORtg, etc.
  const header = $("div[data-template='Partials/Teams/Summary']");
  const topStats: Record<string, string> = {};

  header.find("p").each((_, el) => {
    const text = $(el).text().replace(/\s/g, " ").trim();
    const [label, value] = text.split(": ");
    if (label && value) topStats[label.trim()] = value.trim();
  });

  const parseNum = (val?: string) =>
    val ? parseFloat(val.split(" ")[0] ?? "0") : 0;

  // Map to Prisma Team Model
  await db.team.upsert({
    where: { id: school_id },
    update: {
      logo_url,
      mascot: full_name,
      points_allowed: parseNum(topStats["PA/G"]),
      strength_of_schedule: parseNum(topStats["SOS"]),
      offensive_rating: parseNum(topStats["ORtg"]),
      defensive_rating: parseNum(topStats["DRtg"]),
      wins: parseInt(topStats["Record"]?.split("-")[0] ?? "0"),
      losses: parseInt(topStats["Record"]?.split("-")[1] ?? "0"),
      // Add Seasonal Totals from the footer of the per-game table
      ...mapWebStatsToPrisma(
        scrapeStatRow($("#season-total_per_game tbody tr:nth-child(1)")),
      ),
      scraped: scrapedAt,
    },
    create: {
      id: school_id,
      name: school_id,
      year: 2026, // Or dynamic based on URL
      link: url,
      // ... same stats as above
    },
  });

  // Player Upserts
  const playerRows = $("#per_game tbody tr").toArray();
  for (const row of playerRows) {
    const name = $(row).find("td[data-stat=player] a").text().trim();
    const pId = $(row).find("td[data-stat=player]").attr("data-append-csv");
    if (!pId) continue;

    const pStats = scrapeStatRow($(row)); // Seasonal per-game stats

    await db.player.upsert({
      where: { id: pId },
      update: {
        team_id: school_id,
        ...mapWebStatsToPrisma(pStats),
      },
      create: {
        id: pId,
        name,
        team_id: school_id,
        ...mapWebStatsToPrisma(pStats),
      },
    });
  }
};
