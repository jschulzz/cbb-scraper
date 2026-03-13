import { db } from "../src/server/db";
import { parseTeamPage } from "./parsers/teamParser";

while (true) {
  await new Promise((r) => setTimeout(r, 1000)); // 1 second delay to prevent tight loop
  let team = await db.team.findFirst({
    where: {
      OR: [
        { scraped: null },
        { scraped: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
      ],
    },
    orderBy: [{ scraped: "asc" }, { name: "asc" }],
  });
  if (team) {
    const teamPage = await db.rawPage.findUnique({
      where: { url: team.link as string },
    });
    if (!teamPage) {
      await db.scrapeJob.upsert({
        where: { url: team.link as string },
        update: { status: "PENDING" },
        create: {
          url: team.link as string,
          entityType: "TEAM",
          status: "PENDING",
        },
      });
      continue;
    }

    console.log(`Parsing team page: ${team.link}`);
    await parseTeamPage(teamPage.html, team.link as string, teamPage.scrapedAt);
    continue;
  }
}
