import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Store a new raw event from webhook
export const store = mutation({
  args: {
    tenant_id: v.string(),
    source: v.string(),
    event_type: v.string(),
    timestamp: v.number(),
    raw_payload: v.any(),
    normalized: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const eventId = await ctx.db.insert("events", {
      ...args,
      received_at: Date.now(),
      processed: false,
    });
    return eventId;
  },
});

// Mark event as processed
export const markProcessed = mutation({
  args: {
    eventId: v.id("events"),
    processing_errors: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.eventId, {
      processed: true,
      processed_at: Date.now(),
      processing_errors: args.processing_errors,
    });
  },
});

// Get unprocessed events
export const getUnprocessed = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("events")
      .withIndex("by_processed", (q) => q.eq("processed", false))
      .take(args.limit ?? 100);
  },
});

// Get events by tenant
export const getByTenant = query({
  args: {
    tenant_id: v.string(),
    event_type: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    if (args.event_type) {
      return await ctx.db
        .query("events")
        .withIndex("by_tenant_and_type", (q) =>
          q.eq("tenant_id", args.tenant_id).eq("event_type", args.event_type!)
        )
        .order("desc")
        .take(args.limit ?? 50);
    }
    return await ctx.db
      .query("events")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", args.tenant_id))
      .order("desc")
      .take(args.limit ?? 50);
  },
});

// Get recent events count for a tenant
export const getRecentCount = query({
  args: {
    tenant_id: v.string(),
    since: v.number(),
  },
  handler: async (ctx, args) => {
    const events = await ctx.db
      .query("events")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", args.tenant_id))
      .filter((q) => q.gte(q.field("timestamp"), args.since))
      .collect();
    return events.length;
  },
});
