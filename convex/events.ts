import { v } from "convex/values";
import { internalMutation, internalQuery, query } from "./_generated/server";
import { requireTenantId } from "./tenant";

// Store a new raw event from webhook.
// Ingest only: the tenant comes from the authenticated ingest path (convex/ingest.ts).
export const store = internalMutation({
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
export const markProcessed = internalMutation({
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

// Get unprocessed events (cross-tenant worker query: not callable from clients)
export const getUnprocessed = internalQuery({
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
    event_type: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    if (args.event_type) {
      return await ctx.db
        .query("events")
        .withIndex("by_tenant_and_type", (q) =>
          q.eq("tenant_id", tenant_id).eq("event_type", args.event_type!)
        )
        .order("desc")
        .take(args.limit ?? 50);
    }
    return await ctx.db
      .query("events")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .order("desc")
      .take(args.limit ?? 50);
  },
});

// Get recent events count for a tenant
export const getRecentCount = query({
  args: {
    since: v.number(),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    const events = await ctx.db
      .query("events")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .filter((q) => q.gte(q.field("timestamp"), args.since))
      .collect();
    return events.length;
  },
});
