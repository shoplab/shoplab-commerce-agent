import { v } from "convex/values";
import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import schema from "./schema";

/**
 * Stores one platform event and, when `process` is set, updates the
 * denormalized tables from its normalized payload.
 *
 * Internal: only reachable through the secret-protected HTTP action in
 * `convex/http.ts`, which the Next.js webhook and ingest routes call after
 * they authenticate the sender. `tenant_id` is whatever that route resolved.
 */
export const record = internalAction({
  args: {
    tenant_id: v.string(),
    source: v.string(),
    event_type: v.string(),
    timestamp: v.number(),
    raw_payload: v.any(),
    normalized: schema.tables.events.validator.fields.normalized,
    process: v.boolean(),
  },
  handler: async (ctx, args): Promise<Id<"events">> => {
    const { tenant_id, source, normalized } = args;

    const eventId: Id<"events"> = await ctx.runMutation(internal.events.store, {
      tenant_id,
      source,
      event_type: args.event_type,
      timestamp: args.timestamp,
      raw_payload: args.raw_payload,
      normalized,
    });

    if (!args.process) {
      return eventId;
    }

    if (normalized?.product) {
      const product = normalized.product;
      await ctx.runMutation(internal.products.upsert, {
        tenant_id,
        source,
        external_id: product.external_id,
        sku: product.sku,
        name: product.name,
        description: product.description,
        price: product.price,
        currency: product.currency,
        compare_at_price: product.compare_at_price,
        category: product.category,
        subcategory: product.subcategory,
        tags: product.tags,
        status: product.status,
        published: product.published,
        inventory_quantity: product.inventory_quantity,
        image_url: product.image_url,
        supplier: product.supplier,
        brand: product.brand,
      });
    }

    if (normalized?.order) {
      const order = normalized.order;
      await ctx.runMutation(internal.orders.upsert, {
        tenant_id,
        source,
        external_id: order.external_id,
        order_number: order.order_number,
        customer_email: order.customer_email,
        customer_name: order.customer_name,
        total: order.total,
        subtotal: order.subtotal,
        tax: order.tax,
        shipping_cost: order.shipping,
        discount: order.discount,
        currency: order.currency,
        status: order.status,
        fulfillment_status: order.fulfillment_status,
        payment_status: order.payment_status,
        line_items: order.line_items,
        shipping_address: order.shipping_address,
        billing_address: order.billing_address,
        tracking_number: order.tracking_number,
        carrier: order.carrier,
      });
    }

    if (normalized?.inventory) {
      await ctx.runMutation(internal.inventory.upsert, {
        tenant_id,
        source,
        ...normalized.inventory,
      });
    }

    if (normalized?.review) {
      await ctx.runMutation(internal.reviews.upsert, {
        tenant_id,
        source,
        ...normalized.review,
      });
    }

    if (normalized?.customer) {
      await ctx.runMutation(internal.customers.upsert, {
        tenant_id,
        source,
        ...normalized.customer,
      });
    }

    await ctx.runMutation(internal.events.markProcessed, { eventId });
    return eventId;
  },
});
