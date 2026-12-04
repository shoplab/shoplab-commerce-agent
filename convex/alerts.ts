import { v } from "convex/values";
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { assertOwnedByTenant, requireTenantId } from "./tenant";

export const create = mutation({
  args: {
    type: v.string(),
    severity: v.union(v.literal("info"), v.literal("warning"), v.literal("critical")),
    title: v.string(),
    message: v.string(),
    entity_type: v.optional(v.string()),
    entity_id: v.optional(v.string()),
    metadata: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    return await ctx.db.insert("alerts", {
      ...args,
      tenant_id,
      notified: false,
      acknowledged: false,
      resolved: false,
      created_at: Date.now(),
    });
  },
});

export const getByTenant = query({
  args: {
    resolved: v.optional(v.boolean()),
    severity: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    let q = ctx.db
      .query("alerts")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id));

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
  args: {},
  handler: async (ctx) => {
    const tenant_id = await requireTenantId(ctx);
    return await ctx.db
      .query("alerts")
      .withIndex("by_resolved", (q) =>
        q.eq("tenant_id", tenant_id).eq("resolved", false)
      )
      .order("desc")
      .collect();
  },
});

export const getActiveCount = query({
  args: {},
  handler: async (ctx) => {
    const tenant_id = await requireTenantId(ctx);
    const alerts = await ctx.db
      .query("alerts")
      .withIndex("by_resolved", (q) =>
        q.eq("tenant_id", tenant_id).eq("resolved", false)
      )
      .collect();
    return alerts.length;
  },
});

export const acknowledge = mutation({
  args: {
    alertId: v.id("alerts"),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    assertOwnedByTenant(await ctx.db.get(args.alertId), tenant_id);
    const identity = await ctx.auth.getUserIdentity();
    await ctx.db.patch(args.alertId, {
      acknowledged: true,
      acknowledged_at: Date.now(),
      acknowledged_by: identity?.subject,
    });
  },
});

export const resolve = mutation({
  args: { alertId: v.id("alerts") },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    assertOwnedByTenant(await ctx.db.get(args.alertId), tenant_id);
    await ctx.db.patch(args.alertId, {
      resolved: true,
      resolved_at: Date.now(),
    });
  },
});

// Cross-tenant notification worker functions: not callable from clients.
export const markNotified = internalMutation({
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

export const getUnnotified = internalQuery({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("alerts")
      .filter((q) => q.eq(q.field("notified"), false))
      .take(args.limit ?? 50);
  },
});
