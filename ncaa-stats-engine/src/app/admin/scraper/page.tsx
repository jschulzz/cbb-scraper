// src/app/admin/scraper/page.tsx
"use client";

import { StatCard } from "@/app/_components/stat-card";
import { api } from "@/trpc/react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function ScraperAdmin() {
  const { data: history } = api.scraper.getHistory.useQuery(undefined, {
    refetchInterval: 3000, // Refresh every 3 seconds for near real-time updates
  });
  const { data: stats } = api.scraper.getStats.useQuery(undefined, {
    refetchInterval: 3000,
  });

  return (
    <main className="mx-auto max-w-6xl space-y-8 p-8">
      <h1 className="text-3xl font-bold">Scraper Command Center</h1>

      {/* Inside your ScraperAdmin component */}
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        <StatCard
          label="Pending"
          value={stats?.counts.PENDING ?? 0}
          color="text-yellow-500"
        />
        <StatCard
          label="Rate (JPM)"
          value={stats?.jobsPerMinute ? Number(stats.jobsPerMinute) : 0}
          color="text-blue-400"
        />
        <StatCard
          label="Completed"
          value={stats?.counts.COMPLETED ?? 0}
          color="text-green-500"
        />
        <StatCard
          label="Failed"
          value={stats?.counts.FAILED ?? 0}
          color="text-red-500"
        />

        <div className="col-span-2 rounded-lg border border-gray-200 bg-white p-4 shadow">
          <div className="text-xs font-bold tracking-wider text-gray-500 uppercase">
            Projected Finish
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold text-purple-600">
            {stats?.projectedFinish
              ? new Date(stats.projectedFinish).toLocaleString()
              : "Calculating..."}
          </div>
          <div className="mt-1 text-xs text-gray-400">
            {stats?.etaMinutes
              ? `~${Math.round(stats.etaMinutes / 60)} hours remaining`
              : ""}
          </div>
        </div>
      </div>

      {/* The Progress Graph */}
      <div className="h-[400px] rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Throughput Over Time</h2>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="timestamp"
              tickFormatter={(str) =>
                new Date(str).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              }
            />
            <YAxis />
            <Tooltip
              labelFormatter={(label) => new Date(label).toLocaleString()}
              contentStyle={{
                borderRadius: "8px",
                border: "none",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
            />
            <Legend iconType="circle" />
            <Line
              type="monotone"
              dataKey="completed"
              stroke="#10b981"
              strokeWidth={3}
              dot={false}
              name="Successes"
            />
            <Line
              type="monotone"
              dataKey="failed"
              stroke="#ef4444"
              strokeWidth={2}
              dot={false}
              name="Blocks/Errors"
            />
            <Line
              type="monotone"
              dataKey="pending"
              stroke="#f59e0b"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              name="Remaining"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </main>
  );
}
