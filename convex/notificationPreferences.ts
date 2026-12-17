import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireTenantId } from "./tenant";

export const upsert = mutation({
  args: {
    alert_type: v.string(),
    enabled: v.boolean(),
    channels: v.array(v.string()),
    threshold: v.optional(v.number()),
    frequency: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    const existing = await ctx.db
      .query("notification_preferences")
      .withIndex("by_tenant_type", (q) =>
        q.eq("tenant_id", tenant_id).eq("alert_type", args.alert_type)
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updated_at: Date.now() });
      return existing._id;
    }
    return await ctx.db.insert("notification_preferences", {
      ...args,
      tenant_id,
      updated_at: Date.now(),
    });
  },
});

export const getByTenant = query({
  args: {},
  handler: async (ctx) => {
    const tenant_id = await requireTenantId(ctx);
    return await ctx.db
      .query("notification_preferences")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .collect();
  },
});

export const getForAlertType = query({
  args: { alert_type: v.string() },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    return await ctx.db
      .query("notification_preferences")
      .withIndex("by_tenant_type", (q) =>
        q.eq("tenant_id", tenant_id).eq("alert_type", args.alert_type)
      )
      .first();
  },
});
