# Data Model & Event Schema

## Overview

ShopLab Commerce Agent uses a normalized event-driven data model. All data enters as events via webhooks, gets normalized into platform-agnostic entities, and stored in Convex for real-time querying.

## Design Principles

1. **Event Sourcing**: Store raw events, derive current state
2. **Normalization**: Platform-specific data → unified schema
3. **Multi-Tenancy**: All tables include `tenant_id` for isolation
4. **Denormalization for Speed**: Current state (products, inventory) denormalized for fast queries
5. **Immutability**: Events are append-only, never modified

## Base Event Schema

All incoming webhooks are transformed into this unified event structure:

```typescript
interface Event {
  id: string;                    // UUID
  tenant_id: string;             // Customer/tenant identifier
  source: string;                // "brink", "shopify", "woocommerce"
  event_type: string;            // "order.created", "inventory.updated"
  timestamp: number;             // Unix timestamp (milliseconds)
  received_at: number;           // When we received the webhook
  
  // Original webhook payload (for debugging, replay, audit)
  raw_payload: any;
  
  // Normalized, extracted entities
  normalized: {
    product?: Product;
    order?: Order;
    inventory?: InventoryLevel;
    review?: Review;
    customer?: Customer;
  };
  
  // Processing metadata
  processed: boolean;
  processed_at?: number;
  processing_errors?: string[];
}
```

### Supported Event Types

**Inventory Events**
- `inventory.created`
- `inventory.updated`
- `inventory.deleted`

**Order Events**
- `order.created`
- `order.updated`
- `order.cancelled`
- `order.fulfilled`
- `order.refunded`

**Product Events**
- `product.created`
- `product.updated`
- `product.deleted`
- `product.published`
- `product.unpublished`

**Review Events**
- `review.created`
- `review.updated`
- `review.deleted`

**Customer Events**
- `customer.created`
- `customer.updated`

## Normalized Entities

### Product

```typescript
interface Product {
  id: string;                    // Internal ID
  tenant_id: string;
  source: string;                // Origin platform
  external_id: string;           // Platform's product ID
  sku: string;                   // Stock Keeping Unit
  name: string;
  description?: string;
  
  // Pricing
  price: number;                 // Current price
  currency: string;              // ISO currency code (e.g., "SEK", "USD")
  compare_at_price?: number;     // Original/MSRP price
  
  // Categorization
  category?: string;
  subcategory?: string;
  tags?: string[];
  
  // Inventory
  tracked: boolean;              // Is inventory tracked?
  inventory_quantity?: number;   // Current stock (if tracked)
  
  // Media
  image_url?: string;
  images?: string[];
  
  // Status
  status: "active" | "draft" | "archived";
  published: boolean;
  
  // Metadata
  supplier?: string;
  brand?: string;
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
    unit: string;
  };
  
  // Timestamps
  created_at: number;
  updated_at: number;
}
```

### Order

```typescript
interface Order {
  id: string;                    // Internal ID
  tenant_id: string;
  source: string;
  external_id: string;           // Platform's order ID
  order_number: string;          // Human-readable order number
  
  // Customer
  customer_id?: string;          // Reference to Customer entity
  customer_email: string;
  customer_name?: string;
  
  // Items
  line_items: Array<{
    sku: string;
    product_name: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  
  // Totals
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  currency: string;
  
  // Fulfillment
  status: "pending" | "processing" | "fulfilled" | "cancelled" | "refunded";
  fulfillment_status?: "unfulfilled" | "partial" | "fulfilled";
  payment_status?: "pending" | "paid" | "refunded";
  
  // Shipping
  shipping_address?: Address;
  billing_address?: Address;
  tracking_number?: string;
  carrier?: string;
  
  // Timestamps
  created_at: number;
  updated_at: number;
  fulfilled_at?: number;
  cancelled_at?: number;
}

interface Address {
  name?: string;
  address1: string;
  address2?: string;
  city: string;
  state?: string;
  postal_code: string;
  country: string;
  phone?: string;
}
```

### InventoryLevel

```typescript
interface InventoryLevel {
  id: string;
  tenant_id: string;
  source: string;
  
  // Product reference
  product_id: string;            // Internal product ID
  sku: string;
  
  // Location (if multi-warehouse)
  location_id?: string;
  location_name?: string;
  
  // Quantities
  quantity: number;              // Total on-hand
  available: number;             // Available for sale (on-hand - reserved)
  reserved: number;              // Allocated to orders
  incoming?: number;             // Expected stock from suppliers
  
  // Thresholds
  low_stock_threshold?: number;
  
  // Timestamps
  updated_at: number;
}
```

### Review

```typescript
interface Review {
  id: string;
  tenant_id: string;
  source: string;
  external_id: string;
  
  // Product reference
  product_id: string;
  sku: string;
  
  // Review content
  rating: number;                // 1-5 stars (normalized)
  title?: string;
  text: string;
  
  // Reviewer
  reviewer_name?: string;
  reviewer_email?: string;
  verified_purchase: boolean;
  
  // AI Analysis
  sentiment?: "positive" | "neutral" | "negative";
  sentiment_score?: number;      // -1 to 1
  topics?: string[];             // Extracted topics (e.g., "quality", "shipping")
  
  // Timestamps
  created_at: number;
  updated_at: number;
}
```

### Customer

```typescript
interface Customer {
  id: string;
  tenant_id: string;
  source: string;
  external_id: string;
  
  email: string;
  name?: string;
  phone?: string;
  
  // Aggregated stats
  total_orders: number;
  total_spent: number;
  average_order_value: number;
  
  // Status
  accepts_marketing: boolean;
  
  // Timestamps
  created_at: number;
  updated_at: number;
  last_order_at?: number;
}
```

### Alert

```typescript
interface Alert {
  id: string;
  tenant_id: string;
  
  // Alert details
  type: string;                  // "inventory.low_stock", "sales.drop", etc.
  severity: "info" | "warning" | "critical";
  title: string;
  message: string;
  
  // Context
  entity_type?: "product" | "order" | "inventory";
  entity_id?: string;
  metadata?: any;                // Additional context (e.g., current stock level)
  
  // Notification
  notified: boolean;
  notified_at?: number;
  notification_channels?: string[]; // ["email", "slack"]
  
  // Lifecycle
  acknowledged: boolean;
  acknowledged_at?: number;
  acknowledged_by?: string;
  resolved: boolean;
  resolved_at?: number;
  
  // Timestamps
  created_at: number;
}
```

## Convex Table Schemas

### events

```typescript
defineTable({
  tenant_id: v.string(),
  source: v.string(),
  event_type: v.string(),
  timestamp: v.number(),
  received_at: v.number(),
  raw_payload: v.any(),
  normalized: v.optional(v.object({
    product: v.optional(productSchema),
    order: v.optional(orderSchema),
    inventory: v.optional(inventorySchema),
    review: v.optional(reviewSchema),
  })),
  processed: v.boolean(),
  processed_at: v.optional(v.number()),
  processing_errors: v.optional(v.array(v.string())),
})
  .index("by_tenant", ["tenant_id"])
  .index("by_tenant_and_type", ["tenant_id", "event_type"])
  .index("by_timestamp", ["timestamp"])
  .index("by_processed", ["processed"]);
```

### products

Denormalized current state derived from events.

```typescript
defineTable({
  tenant_id: v.string(),
  source: v.string(),
  external_id: v.string(),
  sku: v.string(),
  name: v.string(),
  description: v.optional(v.string()),
  price: v.number(),
  currency: v.string(),
  category: v.optional(v.string()),
  status: v.union(v.literal("active"), v.literal("draft"), v.literal("archived")),
  inventory_quantity: v.optional(v.number()),
  image_url: v.optional(v.string()),
  created_at: v.number(),
  updated_at: v.number(),
})
  .index("by_tenant", ["tenant_id"])
  .index("by_sku", ["tenant_id", "sku"])
  .index("by_status", ["tenant_id", "status"]);
```

### orders

```typescript
defineTable({
  tenant_id: v.string(),
  source: v.string(),
  external_id: v.string(),
  order_number: v.string(),
  customer_email: v.string(),
  total: v.number(),
  currency: v.string(),
  status: v.string(),
  line_items: v.array(v.object({
    sku: v.string(),
    product_name: v.string(),
    quantity: v.number(),
    price: v.number(),
    total: v.number(),
  })),
  created_at: v.number(),
  updated_at: v.number(),
})
  .index("by_tenant", ["tenant_id"])
  .index("by_customer", ["tenant_id", "customer_email"])
  .index("by_created", ["tenant_id", "created_at"]);
```

### inventory_levels

```typescript
defineTable({
  tenant_id: v.string(),
  sku: v.string(),
  quantity: v.number(),
  available: v.number(),
  reserved: v.number(),
  low_stock_threshold: v.optional(v.number()),
  updated_at: v.number(),
})
  .index("by_tenant", ["tenant_id"])
  .index("by_sku", ["tenant_id", "sku"])
  .index("by_low_stock", ["tenant_id", "quantity"]); // For alert queries
```

### alerts

```typescript
defineTable({
  tenant_id: v.string(),
  type: v.string(),
  severity: v.union(v.literal("info"), v.literal("warning"), v.literal("critical")),
  title: v.string(),
  message: v.string(),
  entity_type: v.optional(v.string()),
  entity_id: v.optional(v.string()),
  notified: v.boolean(),
  acknowledged: v.boolean(),
  resolved: v.boolean(),
  created_at: v.number(),
})
  .index("by_tenant", ["tenant_id"])
  .index("by_unacknowledged", ["tenant_id", "acknowledged"])
  .index("by_severity", ["tenant_id", "severity"]);
```

### tenants

```typescript
defineTable({
  name: v.string(),
  email: v.string(),
  platforms: v.array(v.object({
    platform: v.string(),
    api_key: v.string(),
    webhook_secret: v.string(),
    enabled: v.boolean(),
  })),
  notification_settings: v.object({
    email: v.array(v.string()),
    slack_webhook: v.optional(v.string()),
    alert_thresholds: v.object({
      low_stock: v.number(),
      high_cancellation_rate: v.number(),
    }),
  }),
  created_at: v.number(),
})
  .index("by_email", ["email"]);
```

## Data Flow Example

1. **Brink sends webhook**: `POST /api/webhooks/brink` with inventory update
2. **Webhook handler**:
   - Verifies signature
   - Logs raw payload
   - Enqueues event processing
3. **Event processor**:
   - Parses Brink payload
   - Normalizes to `InventoryLevel` entity
   - Stores as `Event` with normalized data
4. **State updater** (Convex function):
   - Reads new event
   - Updates `inventory_levels` table with current state
5. **Agent monitors** (scheduled function):
   - Queries `inventory_levels` where `quantity < low_stock_threshold`
   - Creates `Alert` records for low stock
6. **Notification service**:
   - Picks up new alerts
   - Sends email/Slack notification
7. **Dashboard**:
   - Real-time Convex subscription updates UI instantly

## Migration Strategy

- Convex handles schema migrations automatically via `convex/schema.ts`
- Additive changes (new fields) are backward compatible
- Breaking changes require data migration functions
- Event replay capability allows reprocessing if normalization logic changes

---

**Last Updated**: 2026-02-17
