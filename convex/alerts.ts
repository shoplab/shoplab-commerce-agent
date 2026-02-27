import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    tenant_id: v.string(),
    type: v.string(),
    severity: v.union(v.literal("info"), v.literal("warning"), v.literal("critical")),
    title: v.string(),
    message: v.string(),
    entity_type: v.optional(v.string()),
    entity_id: v.optional(v.string()),
    metadata: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("alerts", {
      ...args,
      notified: false,
      acknowledged: false,
      resolved: false,
      created_at: Date.now(),
    });
  },
});

export const getByTenant = query({
  args: {
    tenant_id: v.string(),
    resolved: v.optional(v.boolean()),
    severity: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db
      .query("alerts")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", args.tenant_id));

    if (args.resolved !== undefined) {
      q = q.filter((f) => f.eq(f.field("resolved"), args.resolved));
    }
    if (args.severity) {
      q = q.filter((f) => f.eq(f.field("severity"), args.severity));
    }

    return await q.order("desc").take(args.limit ?? 50);
  },
});

export const getActive = query({
  args: { tenant_id: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("alerts")
      .withIndex("by_resolved", (q) =>
        q.eq("tenant_id", args.tenant_id).eq("resolved", false)
      )
      .order("desc")
      .collect();
  },
});

export const getActiveCount = query({
  args: { tenant_id: v.string() },
  handler: async (ctx, args) => {
    const alerts = await ctx.db
      .query("alerts")
      .withIndex("by_resolved", (q) =>
        q.eq("tenant_id", args.tenant_id).eq("resolved", false)
      )
      .collect();
    return alerts.length;
  },
});

export const acknowledge = mutation({
  args: {
    alertId: v.id("alerts"),
    acknowledged_by: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.alertId, {
      acknowledged: true,
      acknowledged_at: Date.now(),
      acknowledged_by: args.acknowledged_by,
    });
  },
});

export const resolve = mutation({
  args: { alertId: v.id("alerts") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.alertId, {
      resolved: true,
      resolved_at: Date.now(),
    });
  },
});

export const markNotified = mutation({
  args: {
    alertId: v.id("alerts"),
    channels: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.alertId, {
      notified: true,
      notified_at: Date.now(),
      notification_channels: args.channels,
    });
  },
});

export const getUnnotified = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("alerts")
      .filter((q) => q.eq(q.field("notified"), false))
      .take(args.limit ?? 50);
  },
});
