import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const upsert = mutation({
  args: {
    tenant_id: v.string(),
    alert_type: v.string(),
    enabled: v.boolean(),
    channels: v.array(v.string()),
    threshold: v.optional(v.number()),
    frequency: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("notification_preferences")
      .withIndex("by_tenant_type", (q) =>
        q.eq("tenant_id", args.tenant_id).eq("alert_type", args.alert_type)
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updated_at: Date.now() });
      return existing._id;
    }
    return await ctx.db.insert("notification_preferences", {
      ...args,
      updated_at: Date.now(),
    });
  },
});

export const getByTenant = query({
  args: { tenant_id: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("notification_preferences")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", args.tenant_id))
      .collect();
  },
});

export const getForAlertType = query({
  args: { tenant_id: v.string(), alert_type: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("notification_preferences")
      .withIndex("by_tenant_type", (q) =>
        q.eq("tenant_id", args.tenant_id).eq("alert_type", args.alert_type)
      )
      .first();
  },
});
