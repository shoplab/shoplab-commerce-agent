import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Check inventory levels every 15 minutes
crons.interval(
  "inventory-check",
  { minutes: 15 },
  internal.agentJobs.checkInventoryLevels,
);

// Analyze sales trends every hour
crons.interval(
  "sales-trends",
  { hours: 1 },
  internal.agentJobs.analyzeSalesTrends,
);

// Daily digest at 9 AM UTC
crons.cron(
  "daily-digest",
  "0 9 * * *",
  internal.agentJobs.generateDailyDigest,
);

// Weekly catalog health check on Mondays at 9 AM UTC
crons.cron(
  "weekly-catalog-health",
  "0 9 * * 1",
  internal.agentJobs.weeklyCatalogHealth,
);

export default crons;
