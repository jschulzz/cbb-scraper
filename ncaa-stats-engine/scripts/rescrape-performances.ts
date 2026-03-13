import { db } from "@/server/db";

async function resetGames() {
  console.log("🔄 Resetting games to PENDING...");

  const result = await db.scrapeJob.updateMany({
    where: {
      // You can add conditions here, e.g., only games from this season
      status: "COMPLETED",
      entityType: "GAME",
    },
    data: {
      status: "PENDING",
    },
  });

  console.log(`✅ Successfully reset ${result.count} games.`);
}

resetGames().catch((e) => {
  console.error(e);
  process.exit(1);
});
