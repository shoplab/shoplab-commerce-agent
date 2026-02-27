import { v } from "convex/values";
import { internalAction, internalQuery, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

// Internal queries used by agent jobs
export const getAllTenants = internalQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("tenants").collect();
  },
});

export const getLowStockForTenant = internalQuery({
  args: { tenant_id: v.string() },
  handler: async (ctx, args) => {
    const items = await ctx.db
      .query("inventory_levels")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", args.tenant_id))
      .collect();

    return items.filter((item) => {
      const threshold = item.low_stock_threshold ?? 10;
      return item.available <= threshold;
    });
  },
});

export const getActiveAlertForSku = internalQuery({
  args: { tenant_id: v.string(), sku: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("alerts")
      .withIndex("by_resolved", (q) =>
        q.eq("tenant_id", args.tenant_id).eq("resolved", false)
      )
      .filter((q) =>
        q.and(
          q.eq(q.field("type"), "inventory.low_stock"),
          q.eq(q.field("entity_id"), args.sku)
        )
      )
      .first();
  },
});

export const createLowStockAlert = internalMutation({
  args: {
    tenant_id: v.string(),
    sku: v.string(),
    available: v.number(),
    threshold: v.number(),
  },
  handler: async (ctx, args) => {
    const severity = args.available <= 0 ? ("critical" as const) : ("warning" as const);
    await ctx.db.insert("alerts", {
      tenant_id: args.tenant_id,
      type: "inventory.low_stock",
      severity,
      title: args.available <= 0
        ? `Out of stock: ${args.sku}`
        : `Low stock warning: ${args.sku}`,
      message: `SKU ${args.sku} has ${args.available} units available (threshold: ${args.threshold})`,
      entity_type: "inventory",
      entity_id: args.sku,
      metadata: { available: args.available, threshold: args.threshold },
      notified: false,
      acknowledged: false,
      resolved: false,
      created_at: Date.now(),
    });
  },
});

// Main cron job actions
export const checkInventoryLevels = internalAction({
  args: {},
  handler: async (ctx) => {
    const tenants = await ctx.runQuery(internal.agentJobs.getAllTenants);

    for (const tenant of tenants) {
      const tenantId = tenant._id as string;
      const lowStockItems = await ctx.runQuery(
        internal.agentJobs.getLowStockForTenant,
        { tenant_id: tenantId }
      );

      for (const item of lowStockItems) {
        const existingAlert = await ctx.runQuery(
          internal.agentJobs.getActiveAlertForSku,
          { tenant_id: tenantId, sku: item.sku }
        );

        if (!existingAlert) {
          await ctx.runMutation(internal.agentJobs.createLowStockAlert, {
            tenant_id: tenantId,
            sku: item.sku,
            available: item.available,
            threshold: item.low_stock_threshold ?? 10,
          });
        }
      }
    }
  },
});

export const analyzeSalesTrends = internalAction({
  args: {},
  handler: async (ctx) => {
    console.log("Sales trends analysis triggered at", new Date().toISOString());
  },
});

export const generateDailyDigest = internalAction({
  args: {},
  handler: async (ctx) => {
    console.log("Daily digest generation triggered at", new Date().toISOString());
  },
});

export const weeklyCatalogHealth = internalAction({
  args: {},
  handler: async (ctx) => {
    console.log("Weekly catalog health check triggered at", new Date().toISOString());
  },
});
