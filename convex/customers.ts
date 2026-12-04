import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { requireTenantId } from "./tenant";

// Ingest only: the tenant comes from the authenticated ingest path (convex/ingest.ts).
export const upsert = internalMutation({
  args: {
    tenant_id: v.string(),
    source: v.string(),
    external_id: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    phone: v.optional(v.string()),
    accepts_marketing: v.boolean(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("customers")
      .withIndex("by_external", (q) =>
        q.eq("tenant_id", args.tenant_id).eq("source", args.source).eq("external_id", args.external_id)
      )
      .first();

    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, {
        ...args,
        updated_at: now,
      });
      return existing._id;
    }
    return await ctx.db.insert("customers", {
      ...args,
      total_orders: 0,
      total_spent: 0,
      average_order_value: 0,
      created_at: now,
      updated_at: now,
    });
  },
});

// Worker function addressed by document id: not callable from clients.
export const updateStats = internalMutation({
  args: {
    customerId: v.id("customers"),
    order_total: v.number(),
  },
  handler: async (ctx, args) => {
    const customer = await ctx.db.get(args.customerId);
    if (!customer) return;

    const total_orders = customer.total_orders + 1;
    const total_spent = customer.total_spent + args.order_total;

    await ctx.db.patch(args.customerId, {
      total_orders,
      total_spent,
      average_order_value: total_spent / total_orders,
      last_order_at: Date.now(),
      updated_at: Date.now(),
    });
  },
});

export const getByTenant = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const tenant_id = await requireTenantId(ctx);
    return await ctx.db
      .query("customers")
      .withIndex("by_tenant", (q) => q.eq("tenant_id", tenant_id))
      .order("desc")
      .take(args.limit ?? 50);
  },
});
