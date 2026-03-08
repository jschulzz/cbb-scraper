import { load } from "cheerio";
import { db } from "../../src/server/db";

export const parseScoreboardPage = async (html: string, url: string) => {
  const $ = load(html);

  const gameLinks = $("table.teams")
    .filter((_, el) => $(el).find("td.desc").text().trim() === "Men's")
    .map((_, el) => $(el).find("td.gamelink a").attr("href"))
    .toArray()
    .filter((x): x is string => !!x);

  for (const link of gameLinks) {
    const fullUrl = link.startsWith("http")
      ? link
      : `https://www.sports-reference.com${link}`;

    // Add the found game to the queue
    await db.scrapeJob.upsert({
      where: { url: fullUrl },
      update: {}, // Don't overwrite if it exists
      create: {
        url: fullUrl,
        entityType: "GAME",
        status: "PENDING",
        priority: 2, // Higher priority than scoreboards
      },
    });
  }
};
