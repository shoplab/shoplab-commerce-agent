import crypto from "crypto";
import type { PlatformAdapter, NormalizedEvent } from "./types";

export const brinkAdapter: PlatformAdapter = {
  platform: "brink",

  supportedEventTypes: [
    "order.created",
    "order.updated",
    "order.cancelled",
    "order.fulfilled",
    "order.refunded",
    "inventory.created",
    "inventory.updated",
    "inventory.deleted",
    "product.created",
    "product.updated",
    "product.deleted",
    "product.published",
    "product.unpublished",
    "review.created",
    "review.updated",
    "review.deleted",
    "customer.created",
    "customer.updated",
  ],

  verifySignature(body: string, signature: string, secret: string): boolean {
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(body);
    const expected = hmac.digest("hex");
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expected)
    );
  },

  parseEvent(eventType: string, payload: unknown): NormalizedEvent {
    const data = payload as Record<string, unknown>;
    const timestamp = typeof data.timestamp === "number"
      ? data.timestamp
      : Date.now();

    const event: NormalizedEvent = {
      event_type: eventType,
      timestamp,
      normalized: {},
    };

    if (eventType.startsWith("product.")) {
      event.normalized.product = {
        external_id: String(data.id ?? data.product_id ?? ""),
        sku: String(data.sku ?? data.article_number ?? ""),
        name: String(data.name ?? data.title ?? ""),
        description: data.description as string | undefined,
        price: Number(data.price ?? data.unit_price ?? 0),
        currency: String(data.currency ?? "SEK"),
        compare_at_price: data.compare_at_price as number | undefined,
        category: data.category as string | undefined,
        tags: data.tags as string[] | undefined,
        tracked: data.track_inventory !== false,
        inventory_quantity: data.stock_quantity as number | undefined,
        image_url: data.image_url as string | undefined,
        images: data.images as string[] | undefined,
        status: (data.status as "active" | "draft" | "archived") ?? "active",
        published: eventType !== "product.unpublished",
        supplier: data.supplier as string | undefined,
        brand: data.brand as string | undefined,
        weight: data.weight as number | undefined,
      };
    }

    if (eventType.startsWith("order.")) {
      const items = (data.line_items ?? data.items ?? []) as Array<Record<string, unknown>>;
      const lineItems = items.map((item) => ({
        sku: String(item.sku ?? item.article_number ?? ""),
        product_name: String(item.name ?? item.product_name ?? ""),
        quantity: Number(item.quantity ?? 1),
        price: Number(item.price ?? item.unit_price ?? 0),
        total: Number(item.total ?? item.row_total ?? 0),
      }));

      const customer = (data.customer ?? {}) as Record<string, unknown>;
      const shipping = (data.shipping_address ?? data.delivery_address ?? {}) as Record<string, unknown>;

      event.normalized.order = {
        external_id: String(data.id ?? data.order_id ?? ""),
        order_number: String(data.order_number ?? data.reference ?? ""),
        customer_email: String(customer.email ?? data.email ?? ""),
        customer_name: (customer.name ?? data.customer_name) as string | undefined,
        line_items: lineItems,
        subtotal: Number(data.subtotal ?? data.sub_total ?? 0),
        tax: Number(data.tax ?? data.vat ?? 0),
        shipping: Number(data.shipping_cost ?? data.delivery_cost ?? 0),
        discount: Number(data.discount ?? 0),
        total: Number(data.total ?? data.grand_total ?? 0),
        currency: String(data.currency ?? "SEK"),
        status: mapBrinkOrderStatus(eventType, data.status as string),
        fulfillment_status: data.fulfillment_status as string | undefined,
        payment_status: data.payment_status as string | undefined,
        shipping_address: shipping.address1
          ? {
              name: shipping.name as string | undefined,
              address1: String(shipping.address1 ?? shipping.street ?? ""),
              address2: shipping.address2 as string | undefined,
              city: String(shipping.city ?? ""),
              state: shipping.state as string | undefined,
              postal_code: String(shipping.postal_code ?? shipping.zip ?? ""),
              country: String(shipping.country ?? ""),
              phone: shipping.phone as string | undefined,
            }
          : undefined,
        tracking_number: data.tracking_number as string | undefined,
        carrier: data.carrier as string | undefined,
      };
    }

    if (eventType.startsWith("inventory.")) {
      event.normalized.inventory = {
        product_id: data.product_id as string | undefined,
        sku: String(data.sku ?? data.article_number ?? ""),
        location_id: data.location_id as string | undefined,
        location_name: data.location_name as string | undefined,
        quantity: Number(data.quantity ?? data.stock ?? 0),
        available: Number(data.available ?? data.quantity ?? 0),
        reserved: Number(data.reserved ?? 0),
        incoming: data.incoming as number | undefined,
        low_stock_threshold: data.low_stock_threshold as number | undefined,
      };
    }

    if (eventType.startsWith("review.")) {
      event.normalized.review = {
        external_id: String(data.id ?? data.review_id ?? ""),
        product_id: String(data.product_id ?? ""),
        sku: String(data.sku ?? ""),
        rating: Number(data.rating ?? 0),
        title: data.title as string | undefined,
        text: String(data.text ?? data.body ?? data.content ?? ""),
        reviewer_name: data.reviewer_name as string | undefined,
        reviewer_email: data.reviewer_email as string | undefined,
        verified_purchase: Boolean(data.verified_purchase ?? false),
      };
    }

    if (eventType.startsWith("customer.")) {
      event.normalized.customer = {
        external_id: String(data.id ?? data.customer_id ?? ""),
        email: String(data.email ?? ""),
        name: data.name as string | undefined,
        phone: data.phone as string | undefined,
        accepts_marketing: Boolean(data.accepts_marketing ?? false),
      };
    }

    return event;
  },
};

function mapBrinkOrderStatus(eventType: string, rawStatus?: string): string {
  if (eventType === "order.cancelled") return "cancelled";
  if (eventType === "order.fulfilled") return "fulfilled";
  if (eventType === "order.refunded") return "refunded";
  if (rawStatus) return rawStatus;
  if (eventType === "order.created") return "pending";
  return "processing";
}
