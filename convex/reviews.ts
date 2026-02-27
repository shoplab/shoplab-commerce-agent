import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const upsert = mutation({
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
    tenant_id: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reviews")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", args.tenant_id))
      .order("desc")
      .take(args.limit ?? 50);
  },
});

export const getByProduct = query({
  args: {
    tenant_id: v.string(),
    sku: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reviews")
      .withIndex("by_product", (q) =>
        q.eq("tenant_id", args.tenant_id).eq("sku", args.sku)
      )
      .order("desc")
      .take(args.limit ?? 50);
  },
});

export const getUnanalyzed = query({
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

export const updateSentiment = mutation({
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
  args: { tenant_id: v.string() },
  handler: async (ctx, args) => {
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", args.tenant_id))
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
