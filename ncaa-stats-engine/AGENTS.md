# Agents.md: Project Context & Knowledge Base

## 🎯 Project Overview

This is a **T3 Stack** (Next.js, Prisma, tRPC, Tailwind) application designed for NCAA Basketball analytics and bracket simulation. The core of the project is a sophisticated, local-first scraping engine designed to bypass aggressive anti-bot measures while maintaining a structured, relational database.

## 🏗️ Architecture: "Offline-First" Scraping

To minimize network overhead and provide "insurance" against site layout changes, we use a two-step data pipeline:

1.  **The Fetcher (Network Layer):**
    - Requests a URL using Playwright.
    - Saves the **Raw HTML** into the `RawPage` table.
    - This is the "expensive" step due to rate limits.
2.  **The Parser (Local Layer):**
    - Reads the HTML from the `RawPage` table.
    - Populates the `Team`, `Player`, `Game`, and `Performance` tables.
    - This can be re-run at any time without hitting the external website.

## 🛡️ Anti-Bot & Rate Limiting Rules

- **Minimum Delay:** **10 seconds** between requests is mandatory.
- **Stealth:** Use `playwright-extra` with the `StealthPlugin`.
- **Persistence:** Use `launchPersistentContext` to save cookies and session data in `./scraper_user_data`.
- **Manual Intervention:** If a 403/Captcha occurs, set `headless: false` in `worker.ts` and solve the challenge manually; the session will be saved.

## 📊 Database Schema Notes (Prisma)

- **Stat Expansion:** All abbreviated column names from the source (e.g., `fga`, `orb`) are expanded to full English versions (e.g., `field_goal_attempts`, `offensive_rebounds`).
- **Numerical Mapping:** Prisma field names cannot start with numbers. Source stats like `2pa` are mapped to `two_point_attempts`.
- **Relational Logic:**
  - A `Game` has explicit `home_team_id` and `away_team_id`.
  - `TeamPerformance` acts as the box-score link between a `Team` and a `Game`.
- **Primary Keys:** We prefer using Sports-Reference string IDs (e.g., `duke-2026`) as primary keys to make upserting from scrapers more predictable.

## 📂 Filesystem Structure

- `src/app/admin/scraper/`: The Next.js UI for monitoring the queue and velocity.
- `scripts/worker.ts`: The standalone Playwright loop. **Run this in a separate terminal.**
- `scripts/parsers/`: Contains specialized logic for `Game`, `Team`, and `Scoreboard` HTML parsing.
- `scripts/mapper.ts`: The central source of truth for converting abbreviated web stats to Prisma fields.

## 🛠️ Operational Commands

- `npm run dev`: Start the Web Dashboard.
- `npm run worker`: Start the scraping engine (`tsx scripts/worker.ts`).
- `npx prisma db push`: Sync schema changes to the local PostgreSQL instance.

## ⚠️ Common Pitfalls for Agents

1.  **Next.js Timeouts:** Never run scraping logic inside a Next.js API route or Server Action. Use the `ScrapeJob` queue and the external worker.
2.  **CSS/Image Blocking:** While blocking assets speeds up the scraper, it can trigger Cloudflare. If blocked, re-enable asset loading to look like a "real" browser.
3.  **Zod Schemas:** Ensure tRPC inputs for the scraper dashboard match the `EntityType` enum in `schema.prisma`.
4.  **Job Recovery:** The worker logic should prioritize `PENDING` jobs but also include a "recovery" check for jobs stuck in `PROCESSING` for >30 minutes.
