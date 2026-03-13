import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";

export const scraperRouter = createTRPCRouter({
  // Reset FAILED jobs to PENDING
  retryFailed: publicProcedure.mutation(async ({ ctx }) => {
    return await ctx.db.scrapeJob.updateMany({
      where: { status: "FAILED" },
      data: { status: "PENDING", error: null },
    });
  }),

  // Add a specific URL to the queue (for testing)
  addJob: publicProcedure
    .input(
      z.object({
        url: z.string().url(),
        type: z.enum(["TEAM", "GAME", "SCOREBOARD"]),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return await ctx.db.scrapeJob.upsert({
        where: { url: input.url },
        update: { status: "PENDING" },
        create: { url: input.url, entityType: input.type, status: "PENDING" },
      });
    }),

  getHistory: publicProcedure.query(async ({ ctx }) => {
    const data = await ctx.db.scrapeSnapshot.findMany({
      orderBy: { timestamp: "desc" },
      take: 100, // Show the last 100 snapshots (roughly 8 hours of data)
    });
    return data.reverse();
  }),

  getStats: publicProcedure.query(async ({ ctx }) => {
    const timeGap = 60 * 5 * 1000; // 1 hour in milliseconds
    const [counts, lastSnapshot, hourAgoSnapshot] = await Promise.all([
      ctx.db.scrapeJob.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      ctx.db.scrapeSnapshot.findFirst({ orderBy: { timestamp: "desc" } }),
      ctx.db.scrapeSnapshot.findFirst({
        where: { timestamp: { lt: new Date(Date.now() - timeGap) } },
        orderBy: { timestamp: "desc" },
      }),
    ]);

    const stats = Object.fromEntries(
      counts.map((c) => [c.status, c._count._all]),
    );
    const pending = stats.PENDING || 0;

    // Calculate Rate: (Current Completed - Past Completed) / Minutes
    let jobsPerMinute = 0;
    let etaMinutes = null;

    if (lastSnapshot && hourAgoSnapshot) {
      const jobDiff = lastSnapshot.completed - hourAgoSnapshot.completed;
      const timeDiff =
        (lastSnapshot.timestamp.getTime() -
          hourAgoSnapshot.timestamp.getTime()) /
        (1000 * 60);
      jobsPerMinute = jobDiff / timeDiff;

      if (jobsPerMinute > 0) {
        etaMinutes = pending / jobsPerMinute;
      }
    }

    return {
      counts: stats,
      jobsPerMinute: jobsPerMinute.toFixed(2),
      etaMinutes: etaMinutes ? Math.round(etaMinutes) : null,
      projectedFinish: etaMinutes
        ? new Date(Date.now() + etaMinutes * 60000)
        : null,
    };
  }),
});
