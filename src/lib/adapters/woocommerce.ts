import crypto from "crypto";
import type { PlatformAdapter, NormalizedEvent } from "./types";

export const woocommerceAdapter: PlatformAdapter = {
  platform: "woocommerce",

  supportedEventTypes: [
    "order.created",
    "order.updated",
    "order.deleted",
    "product.created",
    "product.updated",
    "product.deleted",
    "customer.created",
    "customer.updated",
  ],

  verifySignature(body: string, signature: string, secret: string): boolean {
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(body);
    const expected = `sha256=${hmac.digest("base64")}`;
    try {
      return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expected)
      );
    } catch {
      return false;
    }
  },

  parseEvent(eventType: string, payload: unknown): NormalizedEvent {
    const data = payload as Record<string, unknown>;
    const normalizedType = mapWooEventType(eventType);

    const event: NormalizedEvent = {
      event_type: normalizedType,
      timestamp: Date.now(),
      normalized: {},
    };

    if (eventType.startsWith("product.")) {
      const images = (data.images ?? []) as Array<Record<string, unknown>>;

      event.normalized.product = {
        external_id: String(data.id ?? ""),
        sku: String(data.sku ?? ""),
        name: String(data.name ?? ""),
        description: (data.description as string)?.replace(/<[^>]*>/g, "") ?? undefined,
        price: Number(data.price ?? data.regular_price ?? 0),
        currency: "USD",
        compare_at_price: data.regular_price && data.sale_price
          ? Number(data.regular_price)
          : undefined,
        category: ((data.categories ?? []) as Array<Record<string, unknown>>)[0]?.name as string | undefined,
        tags: ((data.tags ?? []) as Array<Record<string, unknown>>).map(
          (t) => String(t.name ?? "")
        ),
        tracked: data.manage_stock === true,
        inventory_quantity: data.stock_quantity as number | undefined,
        image_url: images[0]?.src as string | undefined,
        images: images.map((img) => String(img.src ?? "")),
        status: data.status === "publish" ? "active" : "draft",
        published: data.status === "publish",
      };
    }

    if (eventType.startsWith("order.")) {
      const items = (data.line_items ?? []) as Array<Record<string, unknown>>;
      const billing = (data.billing ?? {}) as Record<string, unknown>;
      const shipping = (data.shipping ?? {}) as Record<string, unknown>;

      event.normalized.order = {
        external_id: String(data.id ?? ""),
        order_number: String(data.number ?? data.id ?? ""),
        customer_email: String(billing.email ?? ""),
        customer_name: [billing.first_name, billing.last_name].filter(Boolean).join(" ") || undefined,
        line_items: items.map((item) => ({
          sku: String(item.sku ?? ""),
          product_name: String(item.name ?? ""),
          quantity: Number(item.quantity ?? 1),
          price: Number(item.price ?? 0),
          total: Number(item.total ?? 0),
        })),
        subtotal: items.reduce(
          (sum: number, item: Record<string, unknown>) => sum + Number(item.subtotal ?? 0),
          0
        ),
        tax: Number(data.total_tax ?? 0),
        shipping: Number(data.shipping_total ?? 0),
        discount: Number(data.discount_total ?? 0),
        total: Number(data.total ?? 0),
        currency: String(data.currency ?? "USD"),
        status: mapWooOrderStatus(data.status as string),
        fulfillment_status: data.status === "completed" ? "fulfilled" : "unfulfilled",
        payment_status: data.date_paid ? "paid" : "pending",
        shipping_address: shipping.address_1
          ? {
              name: [shipping.first_name, shipping.last_name].filter(Boolean).join(" ") || undefined,
              address1: String(shipping.address_1 ?? ""),
              address2: shipping.address_2 as string | undefined,
              city: String(shipping.city ?? ""),
              state: shipping.state as string | undefined,
              postal_code: String(shipping.postcode ?? ""),
              country: String(shipping.country ?? ""),
              phone: shipping.phone as string | undefined,
            }
          : undefined,
        billing_address: billing.address_1
          ? {
              name: [billing.first_name, billing.last_name].filter(Boolean).join(" ") || undefined,
              address1: String(billing.address_1 ?? ""),
              address2: billing.address_2 as string | undefined,
              city: String(billing.city ?? ""),
              state: billing.state as string | undefined,
              postal_code: String(billing.postcode ?? ""),
              country: String(billing.country ?? ""),
              phone: billing.phone as string | undefined,
            }
          : undefined,
      };
    }

    if (eventType.startsWith("customer.")) {
      event.normalized.customer = {
        external_id: String(data.id ?? ""),
        email: String(data.email ?? ""),
        name: [data.first_name, data.last_name].filter(Boolean).join(" ") || undefined,
        phone: (data.billing as Record<string, unknown>)?.phone as string | undefined,
        accepts_marketing: Boolean(data.is_paying_customer ?? false),
      };
    }

    return event;
  },
};

function mapWooEventType(wooType: string): string {
  return wooType; // WooCommerce uses same format as our internal types
}

function mapWooOrderStatus(status?: string): string {
  const mapping: Record<string, string> = {
    pending: "pending",
    processing: "processing",
    "on-hold": "pending",
    completed: "fulfilled",
    cancelled: "cancelled",
    refunded: "refunded",
    failed: "cancelled",
  };
  return mapping[status ?? ""] ?? "pending";
}
