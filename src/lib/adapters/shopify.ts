import crypto from "crypto";
import type { PlatformAdapter, NormalizedEvent } from "./types";

export const shopifyAdapter: PlatformAdapter = {
  platform: "shopify",

  supportedEventTypes: [
    "orders/create",
    "orders/updated",
    "orders/cancelled",
    "orders/fulfilled",
    "products/create",
    "products/update",
    "products/delete",
    "inventory_levels/update",
    "customers/create",
    "customers/update",
  ],

  verifySignature(body: string, signature: string, secret: string): boolean {
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(body, "utf8");
    const expected = hmac.digest("base64");
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expected)
    );
  },

  parseEvent(eventType: string, payload: unknown): NormalizedEvent {
    const data = payload as Record<string, unknown>;
    const normalizedType = mapShopifyEventType(eventType);

    const event: NormalizedEvent = {
      event_type: normalizedType,
      timestamp: Date.now(),
      normalized: {},
    };

    if (eventType.startsWith("products/")) {
      const variants = (data.variants ?? []) as Array<Record<string, unknown>>;
      const firstVariant = variants[0] ?? {};
      const images = (data.images ?? []) as Array<Record<string, unknown>>;

      event.normalized.product = {
        external_id: String(data.id ?? ""),
        sku: String(firstVariant.sku ?? ""),
        name: String(data.title ?? ""),
        description: (data.body_html as string)?.replace(/<[^>]*>/g, "") ?? undefined,
        price: Number(firstVariant.price ?? 0),
        currency: "USD",
        compare_at_price: firstVariant.compare_at_price
          ? Number(firstVariant.compare_at_price)
          : undefined,
        category: data.product_type as string | undefined,
        tags: typeof data.tags === "string"
          ? data.tags.split(",").map((t: string) => t.trim())
          : undefined,
        tracked: firstVariant.inventory_management === "shopify",
        inventory_quantity: firstVariant.inventory_quantity as number | undefined,
        image_url: (data.image as Record<string, unknown>)?.src as string | undefined,
        images: images.map((img) => String(img.src ?? "")),
        status: data.status === "active" ? "active" : "draft",
        published: data.published_at != null,
        supplier: data.vendor as string | undefined,
        brand: data.vendor as string | undefined,
      };
    }

    if (eventType.startsWith("orders/")) {
      const items = (data.line_items ?? []) as Array<Record<string, unknown>>;
      const customer = (data.customer ?? {}) as Record<string, unknown>;
      const shippingAddr = ((data.shipping_address ?? {}) as Record<string, unknown>);

      event.normalized.order = {
        external_id: String(data.id ?? ""),
        order_number: String(data.order_number ?? data.name ?? ""),
        customer_email: String(data.email ?? customer.email ?? ""),
        customer_name: [customer.first_name, customer.last_name].filter(Boolean).join(" ") || undefined,
        line_items: items.map((item) => ({
          sku: String(item.sku ?? ""),
          product_name: String(item.name ?? item.title ?? ""),
          quantity: Number(item.quantity ?? 1),
          price: Number(item.price ?? 0),
          total: Number(item.price ?? 0) * Number(item.quantity ?? 1),
        })),
        subtotal: Number(data.subtotal_price ?? 0),
        tax: Number(data.total_tax ?? 0),
        shipping: Number(
          ((data.shipping_lines ?? []) as Array<Record<string, unknown>>)
            .reduce((sum: number, s: Record<string, unknown>) => sum + Number(s.price ?? 0), 0)
        ),
        discount: Number(data.total_discounts ?? 0),
        total: Number(data.total_price ?? 0),
        currency: String(data.currency ?? "USD"),
        status: mapShopifyOrderStatus(eventType, data),
        fulfillment_status: data.fulfillment_status as string | undefined,
        payment_status: data.financial_status as string | undefined,
        shipping_address: shippingAddr.address1
          ? {
              name: shippingAddr.name as string | undefined,
              address1: String(shippingAddr.address1 ?? ""),
              address2: shippingAddr.address2 as string | undefined,
              city: String(shippingAddr.city ?? ""),
              state: shippingAddr.province as string | undefined,
              postal_code: String(shippingAddr.zip ?? ""),
              country: String(shippingAddr.country ?? ""),
              phone: shippingAddr.phone as string | undefined,
            }
          : undefined,
      };
    }

    if (eventType === "inventory_levels/update") {
      event.normalized.inventory = {
        sku: String(data.inventory_item_id ?? ""),
        location_id: String(data.location_id ?? ""),
        quantity: Number(data.available ?? 0),
        available: Number(data.available ?? 0),
        reserved: 0,
      };
    }

    if (eventType.startsWith("customers/")) {
      event.normalized.customer = {
        external_id: String(data.id ?? ""),
        email: String(data.email ?? ""),
        name: [data.first_name, data.last_name].filter(Boolean).join(" ") || undefined,
        phone: data.phone as string | undefined,
        accepts_marketing: Boolean(data.accepts_marketing ?? false),
      };
    }

    return event;
  },
};

function mapShopifyEventType(shopifyType: string): string {
  const mapping: Record<string, string> = {
    "orders/create": "order.created",
    "orders/updated": "order.updated",
    "orders/cancelled": "order.cancelled",
    "orders/fulfilled": "order.fulfilled",
    "products/create": "product.created",
    "products/update": "product.updated",
    "products/delete": "product.deleted",
    "inventory_levels/update": "inventory.updated",
    "customers/create": "customer.created",
    "customers/update": "customer.updated",
  };
  return mapping[shopifyType] ?? shopifyType;
}

function mapShopifyOrderStatus(eventType: string, data: Record<string, unknown>): string {
  if (eventType === "orders/cancelled") return "cancelled";
  if (eventType === "orders/fulfilled") return "fulfilled";
  if (data.financial_status === "refunded") return "refunded";
  if (data.fulfillment_status === "fulfilled") return "fulfilled";
  return "pending";
}
