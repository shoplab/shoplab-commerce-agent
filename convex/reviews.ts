import { v } from "convex/values";
import {
  internalMutation,
  internalQuery,
  query,
} from "./_generated/server";
import { requireTenantId } from "./tenant";

// Ingest only: the tenant comes from the authenticated ingest path (convex/ingest.ts).
export const upsert = internalMutation({
  args: {
    tenant_id: v.string(),
    source: v.string(),
    external_id: v.string(),
    product_id: v.optional(v.string()),
    sku: v.string(),
    rating: v.number(),
    title: v.optional(v.string()),
    text: v.string(),
    reviewer_name: v.optional(v.string()),
    reviewer_email: v.optional(v.string()),
    verified_purchase: v.boolean(),
    sentiment: v.optional(v.union(v.literal("positive"), v.literal("neutral"), v.literal("negative"))),
    sentiment_score: v.optional(v.number()),
    topics: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("reviews")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", args.tenant_id))
      .filter((q) =>
        q.and(
          q.eq(q.field("source"), args.source),
          q.eq(q.field("external_id"), args.external_id)
        )
      )
      .first();

    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updated_at: now });
      return existing._id;
    }
    return await ctx.db.insert("reviews", {
      ...args,
      created_at: now,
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
      .query("reviews")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .order("desc")
      .take(args.limit ?? 50);
  },
});

export const getByProduct = query({
  args: {
    sku: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    return await ctx.db
      .query("reviews")
      .withIndex("by_product", (q) =>
        q.eq("tenant_id", tenant_id).eq("sku", args.sku)
      )
      .order("desc")
      .take(args.limit ?? 50);
  },
});

// Sentiment worker functions: not callable from clients.
export const getUnanalyzed = internalQuery({
  args: { tenant_id: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", args.tenant_id))
      .filter((q) => q.eq(q.field("sentiment"), undefined))
      .take(args.limit ?? 50);
    return reviews;
  },
});

export const updateSentiment = internalMutation({
  args: {
    reviewId: v.id("reviews"),
    sentiment: v.union(v.literal("positive"), v.literal("neutral"), v.literal("negative")),
    sentiment_score: v.number(),
    topics: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.reviewId, {
      sentiment: args.sentiment,
      sentiment_score: args.sentiment_score,
      topics: args.topics,
      updated_at: Date.now(),
    });
  },
});

export const getSentimentSummary = query({
  args: {},
  handler: async (ctx) => {
    const tenant_id = await requireTenantId(ctx);
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .collect();

    let positive = 0, neutral = 0, negative = 0, unanalyzed = 0;
    let totalRating = 0;

    for (const review of reviews) {
      totalRating += review.rating;
      if (!review.sentiment) unanalyzed++;
      else if (review.sentiment === "positive") positive++;
      else if (review.sentiment === "neutral") neutral++;
      else negative++;
    }

    return {
      total: reviews.length,
      positive,
      neutral,
      negative,
      unanalyzed,
      averageRating: reviews.length > 0 ? totalRating / reviews.length : 0,
    };
  },
});
