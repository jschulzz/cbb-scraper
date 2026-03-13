import { db } from "../src/server/db";
import { chromium } from "playwright-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import { parseGamePage } from "./parsers/gameParser";
import { parseTeamPage } from "./parsers/teamParser";
import { parseScoreboardPage } from "./parsers/scoreboardParser";
import type { Page } from "playwright";

chromium.use(StealthPlugin());

const TIMEOUT = 4 * 1000; // 7 seconds between each job to be nice to the server
// scripts/worker.ts (Add to your loop or a separate setInterval)
async function takeSnapshot() {
  const counts = await db.scrapeJob.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const stats = Object.fromEntries(
    counts.map((c) => [c.status, c._count._all]),
  );

  await db.scrapeSnapshot.create({
    data: {
      pending: stats.PENDING || 0,
      completed: stats.COMPLETED || 0,
      failed: stats.FAILED || 0,
      processing: stats.PROCESSING || 0,
    },
  });
}

const MAX_RETRIES = 5;
let page: Page;

async function mainWorker() {
  //   const browser = await chromium.launch({ headless: false });
  const context = await chromium.launchPersistentContext(
    "./scraper_user_data",
    {
      headless: false,
      viewport: { width: 1280, height: 720 },
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    },
  );
  while (true) {
    let job = await db.scrapeJob.findFirst({
      where: {
        OR: [
          { status: "PENDING" },
          {
            status: "FAILED",
            // retryCount: { lt: MAX_RETRIES },
          },
          // Recovery: Grab jobs stuck in 'PROCESSING' for more than 30 mins
          {
            status: "PROCESSING",
            // updatedAt: { lt: new Date(Date.now() - 30 * 60 * 1000) },
          },
        ],
      },
      orderBy: [
        // 1. Always do Scoreboards/Seeds first so the queue can grow
        { priority: "asc" },

        // 2. Prioritize Pending over Failed (stops the infinite retry loop)
        { status: "desc" }, // 'PENDING' comes after 'FAILED' alphabetically, hence 'desc'

        // 3. Try things that haven't failed yet before things that have failed 4 times
        { retryCount: "asc" },

        // 4. Finally, grab the oldest one
        { updatedAt: "asc" },
      ],
    });

    if (!job) {
      await new Promise((r) => setTimeout(r, 1000));
      continue;
    }

    try {
      await db.scrapeJob.update({
        where: { id: job.id },
        data: { status: "PROCESSING" },
      });

      // 1. Check Cache first
      let rawPage = await db.rawPage.findUnique({ where: { url: job.url } });
      console.log(
        "Found RAW Page:",
        !!rawPage,
        "Expired:",
        rawPage ? isExpired(rawPage.scrapedAt, rawPage.entityType) : "N/A",
      );

      if (!rawPage || isExpired(rawPage.scrapedAt, rawPage.entityType)) {
        console.log(`[Network] Fetching: ${job.url}`);
        // page = await context.newPage();
        // await page.goto(job.url, {
        //   timeout: TIMEOUT,
        //   waitUntil: "networkidle",
        // });
        // const html = await page.content();
        const response = await fetch(job.url, {
          // headers: {
          //   "User-Agent":
          //     "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
          // },
        });
        const html = await response.text();

        if (
          html.includes(
            "https://www.cloudflare.com?utm_source=challenge&amp;utm_campaign=m",
          )
        ) {
          console.error("Blocked by Cloudflare on URL:", job.url);
          // await page.close();

          throw new Error("Blocked by Cloudflare");
        }

        rawPage = await db.rawPage.upsert({
          where: { url: job.url },
          update: { html, scrapedAt: new Date() },
          create: { url: job.url, html, entityType: job.entityType },
        });

        // await page.close();
        // THE 10 SECOND RULE
        await new Promise((r) => setTimeout(r, TIMEOUT));
      }

      // 2. Parse from Raw HTML (No network hits here)
      if (job.entityType === "GAME") await parseGamePage(rawPage.html, job.url);
      if (job.entityType === "TEAM")
        await parseTeamPage(rawPage.html, job.url, rawPage.scrapedAt);
      if (job.entityType === "SCOREBOARD")
        await parseScoreboardPage(rawPage.html, job.url);

      await db.scrapeJob.update({
        where: { id: job.id },
        data: {
          status: "COMPLETED",
          lastScraped: new Date(),
          retryCount: 0, // Reset on success!
        },
      });
    } catch (error) {
      console.error(`Attempt ${job.retryCount + 1} failed for ${job.url}`);

      await db.scrapeJob.update({
        where: { id: job.id },
        data: {
          status: "FAILED",
          error: String(error),
          retryCount: { increment: 1 }, // Stop the loop eventually
        },
      });
      // await page.close();
    }
  }
}
function isExpired(scrapedAt: Date, type: string): boolean {
  const EXPIRATION_MS = 1000 * 60 * 60 * 48; // 48 hours
  if (type === "GAME") {
    return false;
  }
  if (type === "SCOREBOARD") {
    return false;
  }
  return Date.now() - scrapedAt.getTime() > EXPIRATION_MS;
}
mainWorker();
setInterval(takeSnapshot, 1000 * 30); // Take snapshot every 30 seconds
