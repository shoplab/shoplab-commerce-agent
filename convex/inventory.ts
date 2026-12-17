import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { requireTenantId } from "./tenant";

// Ingest only: the tenant comes from the authenticated ingest path (convex/ingest.ts).
export const upsert = internalMutation({
  args: {
    tenant_id: v.string(),
    source: v.string(),
    sku: v.string(),
    product_id: v.optional(v.string()),
    location_id: v.optional(v.string()),
    location_name: v.optional(v.string()),
    quantity: v.number(),
    available: v.number(),
    reserved: v.number(),
    incoming: v.optional(v.number()),
    low_stock_threshold: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("inventory_levels")
      .withIndex("by_sku", (q) =>
        q.eq("tenant_id", args.tenant_id).eq("sku", args.sku)
      )
      .first();

    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updated_at: now });
      return existing._id;
    }
    return await ctx.db.insert("inventory_levels", {
      ...args,
      updated_at: now,
    });
  },
});

export const getByTenant = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    return await ctx.db
      .query("inventory_levels")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .take(args.limit ?? 100);
  },
});

export const getBySku = query({
  args: { sku: v.string() },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    return await ctx.db
      .query("inventory_levels")
      .withIndex("by_sku", (q) =>
        q.eq("tenant_id", tenant_id).eq("sku", args.sku)
      )
      .first();
  },
});

export const getLowStock = query({
  args: {
    threshold: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    const all = await ctx.db
      .query("inventory_levels")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .collect();

    return all.filter((item) => {
      const threshold = item.low_stock_threshold ?? args.threshold ?? 10;
      return item.available <= threshold;
    });
  },
});

export const getHealthSummary = query({
  args: {},
  handler: async (ctx) => {
    const tenant_id = await requireTenantId(ctx);
    const all = await ctx.db
      .query("inventory_levels")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .collect();

    let healthy = 0;
    let low = 0;
    let outOfStock = 0;

    for (const item of all) {
      const threshold = item.low_stock_threshold ?? 10;
      if (item.available <= 0) outOfStock++;
      else if (item.available <= threshold) low++;
      else healthy++;
    }

    return { total: all.length, healthy, low, outOfStock };
  },
});
