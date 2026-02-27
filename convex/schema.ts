import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const lineItemSchema = v.object({
  sku: v.string(),
  product_name: v.string(),
  quantity: v.number(),
  price: v.number(),
  total: v.number(),
});

const addressSchema = v.object({
  name: v.optional(v.string()),
  address1: v.string(),
  address2: v.optional(v.string()),
  city: v.string(),
  state: v.optional(v.string()),
  postal_code: v.string(),
  country: v.string(),
  phone: v.optional(v.string()),
});

const platformConfigSchema = v.object({
  platform: v.string(),
  api_key: v.string(),
  webhook_secret: v.string(),
  enabled: v.boolean(),
});

export default defineSchema({
  events: defineTable({
    tenant_id: v.string(),
    source: v.string(),
    event_type: v.string(),
    timestamp: v.number(),
    received_at: v.number(),
    raw_payload: v.any(),
    normalized: v.optional(
      v.object({
        product: v.optional(
          v.object({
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
            tracked: v.boolean(),
            inventory_quantity: v.optional(v.number()),
            image_url: v.optional(v.string()),
            images: v.optional(v.array(v.string())),
            status: v.union(
              v.literal("active"),
              v.literal("draft"),
              v.literal("archived")
            ),
            published: v.boolean(),
            supplier: v.optional(v.string()),
            brand: v.optional(v.string()),
            weight: v.optional(v.number()),
          })
        ),
        order: v.optional(
          v.object({
            external_id: v.string(),
            order_number: v.string(),
            customer_id: v.optional(v.string()),
            customer_email: v.string(),
            customer_name: v.optional(v.string()),
            line_items: v.array(lineItemSchema),
            subtotal: v.number(),
            tax: v.number(),
            shipping: v.number(),
            discount: v.number(),
            total: v.number(),
            currency: v.string(),
            status: v.string(),
            fulfillment_status: v.optional(v.string()),
            payment_status: v.optional(v.string()),
            shipping_address: v.optional(addressSchema),
            billing_address: v.optional(addressSchema),
            tracking_number: v.optional(v.string()),
            carrier: v.optional(v.string()),
          })
        ),
        inventory: v.optional(
          v.object({
            product_id: v.optional(v.string()),
            sku: v.string(),
            location_id: v.optional(v.string()),
            location_name: v.optional(v.string()),
            quantity: v.number(),
            available: v.number(),
            reserved: v.number(),
            incoming: v.optional(v.number()),
            low_stock_threshold: v.optional(v.number()),
          })
        ),
        review: v.optional(
          v.object({
            external_id: v.string(),
            product_id: v.string(),
            sku: v.string(),
            rating: v.number(),
            title: v.optional(v.string()),
            text: v.string(),
            reviewer_name: v.optional(v.string()),
            reviewer_email: v.optional(v.string()),
            verified_purchase: v.boolean(),
          })
        ),
        customer: v.optional(
          v.object({
            external_id: v.string(),
            email: v.string(),
            name: v.optional(v.string()),
            phone: v.optional(v.string()),
            accepts_marketing: v.boolean(),
          })
        ),
      })
    ),
    processed: v.boolean(),
    processed_at: v.optional(v.number()),
    processing_errors: v.optional(v.array(v.string())),
  })
    .index("by_tenant", ["tenant_id"])
    .index("by_tenant_and_type", ["tenant_id", "event_type"])
    .index("by_timestamp", ["timestamp"])
    .index("by_processed", ["processed"]),

  products: defineTable({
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
    status: v.union(
      v.literal("active"),
      v.literal("draft"),
      v.literal("archived")
    ),
    published: v.boolean(),
    inventory_quantity: v.optional(v.number()),
    image_url: v.optional(v.string()),
    supplier: v.optional(v.string()),
    brand: v.optional(v.string()),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_tenant", ["tenant_id"])
    .index("by_sku", ["tenant_id", "sku"])
    .index("by_status", ["tenant_id", "status"])
    .index("by_external", ["tenant_id", "source", "external_id"]),

  orders: defineTable({
    tenant_id: v.string(),
    source: v.string(),
    external_id: v.string(),
    order_number: v.string(),
    customer_email: v.string(),
    customer_name: v.optional(v.string()),
    total: v.number(),
    subtotal: v.number(),
    tax: v.number(),
    shipping_cost: v.number(),
    discount: v.number(),
    currency: v.string(),
    status: v.string(),
    fulfillment_status: v.optional(v.string()),
    payment_status: v.optional(v.string()),
    line_items: v.array(lineItemSchema),
    shipping_address: v.optional(addressSchema),
    billing_address: v.optional(addressSchema),
    tracking_number: v.optional(v.string()),
    carrier: v.optional(v.string()),
    created_at: v.number(),
    updated_at: v.number(),
    fulfilled_at: v.optional(v.number()),
    cancelled_at: v.optional(v.number()),
  })
    .index("by_tenant", ["tenant_id"])
    .index("by_customer", ["tenant_id", "customer_email"])
    .index("by_created", ["tenant_id", "created_at"])
    .index("by_status", ["tenant_id", "status"])
    .index("by_external", ["tenant_id", "source", "external_id"]),

  inventory_levels: defineTable({
    tenant_id: v.string(),
    source: v.string(),
    sku: v.string(),
    product_id: v.optional(v.string()),
    location_id: v.optional(v.string()),
    location_name: v.optional(v.string()),
    quantity: v.number(),
    available: v.number(),
    reserved: v.number(),
    incoming: v.optional(v.number()),
    low_stock_threshold: v.optional(v.number()),
    updated_at: v.number(),
  })
    .index("by_tenant", ["tenant_id"])
    .index("by_sku", ["tenant_id", "sku"])
    .index("by_low_stock", ["tenant_id", "quantity"]),

  reviews: defineTable({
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
    sentiment: v.optional(
      v.union(v.literal("positive"), v.literal("neutral"), v.literal("negative"))
    ),
    sentiment_score: v.optional(v.number()),
    topics: v.optional(v.array(v.string())),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_tenant", ["tenant_id"])
    .index("by_product", ["tenant_id", "sku"])
    .index("by_rating", ["tenant_id", "rating"])
    .index("by_sentiment", ["tenant_id", "sentiment"]),

  alerts: defineTable({
    tenant_id: v.string(),
    type: v.string(),
    severity: v.union(
      v.literal("info"),
      v.literal("warning"),
      v.literal("critical")
    ),
    title: v.string(),
    message: v.string(),
    entity_type: v.optional(v.string()),
    entity_id: v.optional(v.string()),
    metadata: v.optional(v.any()),
    notified: v.boolean(),
    notified_at: v.optional(v.number()),
    notification_channels: v.optional(v.array(v.string())),
    acknowledged: v.boolean(),
    acknowledged_at: v.optional(v.number()),
    acknowledged_by: v.optional(v.string()),
    resolved: v.boolean(),
    resolved_at: v.optional(v.number()),
    created_at: v.number(),
  })
    .index("by_tenant", ["tenant_id"])
    .index("by_unacknowledged", ["tenant_id", "acknowledged"])
    .index("by_severity", ["tenant_id", "severity"])
    .index("by_type", ["tenant_id", "type"])
    .index("by_resolved", ["tenant_id", "resolved"]),

  tenants: defineTable({
    clerk_org_id: v.optional(v.string()),
    name: v.string(),
    email: v.string(),
    plan: v.optional(v.string()),
    platforms: v.array(platformConfigSchema),
    notification_settings: v.object({
      email: v.array(v.string()),
      slack_webhook: v.optional(v.string()),
      custom_webhook: v.optional(v.string()),
      alert_thresholds: v.object({
        low_stock: v.number(),
        high_cancellation_rate: v.number(),
      }),
    }),
    onboarding_completed: v.optional(v.boolean()),
    created_at: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_clerk_org", ["clerk_org_id"]),

  customers: defineTable({
    tenant_id: v.string(),
    source: v.string(),
    external_id: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    phone: v.optional(v.string()),
    total_orders: v.number(),
    total_spent: v.number(),
    average_order_value: v.number(),
    accepts_marketing: v.boolean(),
    created_at: v.number(),
    updated_at: v.number(),
    last_order_at: v.optional(v.number()),
  })
    .index("by_tenant", ["tenant_id"])
    .index("by_email", ["tenant_id", "email"])
    .index("by_external", ["tenant_id", "source", "external_id"]),

  notification_preferences: defineTable({
    tenant_id: v.string(),
    alert_type: v.string(),
    enabled: v.boolean(),
    channels: v.array(v.string()),
    threshold: v.optional(v.number()),
    frequency: v.optional(v.string()),
    updated_at: v.number(),
  })
    .index("by_tenant", ["tenant_id"])
    .index("by_tenant_type", ["tenant_id", "alert_type"]),
});
