import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const upsert = mutation({
  args: {
    tenant_id: v.string(),
    source: v.string(),
    external_id: v.string(),
    sku: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    price: v.number(),
    currency: v.string(),
    compare_at_price: v.optional(v.number()),
    category: v.optional(v.string()),
    subcategory: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    status: v.union(v.literal("active"), v.literal("draft"), v.literal("archived")),
    published: v.boolean(),
    inventory_quantity: v.optional(v.number()),
    image_url: v.optional(v.string()),
    supplier: v.optional(v.string()),
    brand: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("products")
      .withIndex("by_external", (q) =>
        q.eq("tenant_id", args.tenant_id).eq("source", args.source).eq("external_id", args.external_id)
      )
      .first();

    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updated_at: now });
      return existing._id;
    }
    return await ctx.db.insert("products", {
      ...args,
      created_at: now,
      updated_at: now,
    });
  },
});

export const getByTenant = query({
  args: {
    tenant_id: v.string(),
    status: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    if (args.status) {
      return await ctx.db
        .query("products")
        .withIndex("by_status", (q) =>
          q.eq("tenant_id", args.tenant_id).eq("status", args.status as "active" | "draft" | "archived")
        )
        .order("desc")
        .take(args.limit ?? 100);
    }
    return await ctx.db
      .query("products")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", args.tenant_id))
      .order("desc")
      .take(args.limit ?? 100);
  },
});

export const getBySku = query({
  args: { tenant_id: v.string(), sku: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("products")
      .withIndex("by_sku", (q) =>
        q.eq("tenant_id", args.tenant_id).eq("sku", args.sku)
      )
      .first();
  },
});

export const getCount = query({
  args: { tenant_id: v.string() },
  handler: async (ctx, args) => {
    const products = await ctx.db
      .query("products")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", args.tenant_id))
      .collect();
    return products.length;
  },
});

export const remove = mutation({
  args: { tenant_id: v.string(), source: v.string(), external_id: v.string() },
  handler: async (ctx, args) => {
    const product = await ctx.db
      .query("products")
      .withIndex("by_external", (q) =>
        q.eq("tenant_id", args.tenant_id).eq("source", args.source).eq("external_id", args.external_id)
      )
      .first();
    if (product) {
      await ctx.db.delete(product._id);
    }
  },
});
