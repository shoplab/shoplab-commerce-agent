import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";
import { getAdapter } from "@/lib/adapters";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-wc-webhook-signature") ?? "";
    const tenantId = request.headers.get("x-tenant-id") ?? "";
    const topic = request.headers.get("x-wc-webhook-topic") ?? "";

    if (!tenantId) {
      return NextResponse.json(
        { error: "Missing x-tenant-id header" },
        { status: 400 }
      );
    }

    if (!topic) {
      return NextResponse.json(
        { error: "Missing x-wc-webhook-topic header" },
        { status: 400 }
      );
    }

    const adapter = getAdapter("woocommerce");
    const webhookSecret = process.env.WOOCOMMERCE_WEBHOOK_SECRET;

    if (webhookSecret && signature) {
      const isValid = adapter.verifySignature(body, signature, webhookSecret);
      if (!isValid) {
        return NextResponse.json(
          { error: "Invalid webhook signature" },
          { status: 401 }
        );
      }
    }

    const payload = JSON.parse(body);
    // WooCommerce topic format: "action.resource" e.g. "order.created"
    const eventType = topic.includes(".") ? topic : `${topic}.created`;
    const normalized = adapter.parseEvent(eventType, payload);

    const eventId = await convex.mutation(api.events.store, {
      tenant_id: tenantId,
      source: "woocommerce",
      event_type: normalized.event_type,
      timestamp: normalized.timestamp,
      raw_payload: payload,
      normalized: normalized.normalized,
    });

    await processNormalizedEvent(tenantId, "woocommerce", normalized);
    await convex.mutation(api.events.markProcessed, { eventId });

    return NextResponse.json({ success: true, eventId });
  } catch (error) {
    console.error("WooCommerce webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

async function processNormalizedEvent(
  tenantId: string,
  source: string,
  event: ReturnType<ReturnType<typeof getAdapter>["parseEvent"]>
) {
  const { normalized } = event;

  if (normalized.product) {
    await convex.mutation(api.products.upsert, {
      tenant_id: tenantId,
      source,
      external_id: normalized.product.external_id,
      sku: normalized.product.sku,
      name: normalized.product.name,
      description: normalized.product.description,
      price: normalized.product.price,
      currency: normalized.product.currency,
      compare_at_price: normalized.product.compare_at_price,
      category: normalized.product.category,
      subcategory: normalized.product.subcategory,
      tags: normalized.product.tags,
      status: normalized.product.status,
      published: normalized.product.published,
      inventory_quantity: normalized.product.inventory_quantity,
      image_url: normalized.product.image_url,
      supplier: normalized.product.supplier,
      brand: normalized.product.brand,
    });
  }

  if (normalized.order) {
    await convex.mutation(api.orders.upsert, {
      tenant_id: tenantId,
      source,
      external_id: normalized.order.external_id,
      order_number: normalized.order.order_number,
      customer_email: normalized.order.customer_email,
      customer_name: normalized.order.customer_name,
      total: normalized.order.total,
      subtotal: normalized.order.subtotal,
      tax: normalized.order.tax,
      shipping_cost: normalized.order.shipping,
      discount: normalized.order.discount,
      currency: normalized.order.currency,
      status: normalized.order.status,
      fulfillment_status: normalized.order.fulfillment_status,
      payment_status: normalized.order.payment_status,
      line_items: normalized.order.line_items,
      shipping_address: normalized.order.shipping_address,
      billing_address: normalized.order.billing_address,
      tracking_number: normalized.order.tracking_number,
      carrier: normalized.order.carrier,
    });
  }

  if (normalized.inventory) {
    await convex.mutation(api.inventory.upsert, {
      tenant_id: tenantId,
      source,
      sku: normalized.inventory.sku,
      product_id: normalized.inventory.product_id,
      location_id: normalized.inventory.location_id,
      location_name: normalized.inventory.location_name,
      quantity: normalized.inventory.quantity,
      available: normalized.inventory.available,
      reserved: normalized.inventory.reserved,
      incoming: normalized.inventory.incoming,
      low_stock_threshold: normalized.inventory.low_stock_threshold,
    });
  }

  if (normalized.review) {
    await convex.mutation(api.reviews.upsert, {
      tenant_id: tenantId,
      source,
      external_id: normalized.review.external_id,
      product_id: normalized.review.product_id,
      sku: normalized.review.sku,
      rating: normalized.review.rating,
      title: normalized.review.title,
      text: normalized.review.text,
      reviewer_name: normalized.review.reviewer_name,
      reviewer_email: normalized.review.reviewer_email,
      verified_purchase: normalized.review.verified_purchase,
    });
  }

  if (normalized.customer) {
    await convex.mutation(api.customers.upsert, {
      tenant_id: tenantId,
      source,
      external_id: normalized.customer.external_id,
      email: normalized.customer.email,
      name: normalized.customer.name,
      phone: normalized.customer.phone,
      accepts_marketing: normalized.customer.accepts_marketing,
    });
  }
}
