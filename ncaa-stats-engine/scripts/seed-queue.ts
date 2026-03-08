// scripts/seed-queue.ts
import { db } from "../src/server/db";

async function seed() {
  const startDate = new Date("2025-11-08");
  const endDate = new Date("2026-04-15");

  for (let d = startDate; d <= endDate; d.setDate(d.getDate() + 1)) {
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const day = d.getDate();

    const url = `https://www.sports-reference.com/cbb/boxscores/index.cgi?month=${month}&day=${day}&year=${year}`;
    await db.scrapeJob.upsert({
      where: { url },
      update: {},
      create: {
        url,
        entityType: "SCOREBOARD",
        priority: 1,
      },
    });
  }
}

// seed();
