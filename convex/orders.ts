import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { requireTenantId } from "./tenant";

// Ingest only: the tenant comes from the authenticated ingest path (convex/ingest.ts).
export const upsert = internalMutation({
  args: {
    tenant_id: v.string(),
    source: v.string(),
    external_id: v.string(),
    order_number: v.string(),
    customer_email: v.string(),
    customer_name: v.optional(v.string()),
    total: v.number(),
    subtotal: v.number(),
    tax: v.number(),
    shipping_cost: v.number(),
    discount: v.number(),
    currency: v.string(),
    status: v.string(),
    fulfillment_status: v.optional(v.string()),
    payment_status: v.optional(v.string()),
    line_items: v.array(v.object({
      sku: v.string(),
      product_name: v.string(),
      quantity: v.number(),
      price: v.number(),
      total: v.number(),
    })),
    shipping_address: v.optional(v.any()),
    billing_address: v.optional(v.any()),
    tracking_number: v.optional(v.string()),
    carrier: v.optional(v.string()),
    fulfilled_at: v.optional(v.number()),
    cancelled_at: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("orders")
      .withIndex("by_external", (q) =>
        q.eq("tenant_id", args.tenant_id).eq("source", args.source).eq("external_id", args.external_id)
      )
      .first();

    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updated_at: now });
      return existing._id;
    }
    return await ctx.db.insert("orders", {
      ...args,
      created_at: now,
      updated_at: now,
    });
  },
});

export const getByTenant = query({
  args: {
    status: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    if (args.status) {
      return await ctx.db
        .query("orders")
        .withIndex("by_status", (q) =>
          q.eq("tenant_id", tenant_id).eq("status", args.status!)
        )
        .order("desc")
        .take(args.limit ?? 50);
    }
    return await ctx.db
      .query("orders")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .order("desc")
      .take(args.limit ?? 50);
  },
});

export const getRecent = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    return await ctx.db
      .query("orders")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .order("desc")
      .take(args.limit ?? 20);
  },
});

export const getRevenue = query({
  args: {
    since: v.number(),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .filter((q) => q.gte(q.field("created_at"), args.since))
      .collect();

    const total = orders.reduce((sum, o) => sum + o.total, 0);
    const count = orders.length;
    return { total, count, average: count > 0 ? total / count : 0 };
  },
});

export const getOrderTrends = query({
  args: {
    days: v.number(),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    const since = Date.now() - args.days * 24 * 60 * 60 * 1000;
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .filter((q) => q.gte(q.field("created_at"), since))
      .collect();

    // Group by day
    const byDay: Record<string, { count: number; revenue: number }> = {};
    for (const order of orders) {
      const day = new Date(order.created_at).toISOString().split("T")[0];
      if (!byDay[day]) byDay[day] = { count: 0, revenue: 0 };
      byDay[day].count++;
      byDay[day].revenue += order.total;
    }

    return Object.entries(byDay)
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));
  },
});

export const getStatusBreakdown = query({
  args: {},
  handler: async (ctx) => {
    const tenant_id = await requireTenantId(ctx);
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .collect();

    const breakdown: Record<string, number> = {};
    for (const order of orders) {
      breakdown[order.status] = (breakdown[order.status] || 0) + 1;
    }
    return breakdown;
  },
});
