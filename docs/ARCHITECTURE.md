# Architecture Documentation

## System Overview

ShopLab Commerce Agent is a multi-tenant, event-driven AI system designed to ingest e-commerce data from various platforms, normalize it into a unified schema, and provide intelligent analysis and proactive monitoring.

## Core Principles

1. **Event-Driven**: All data enters the system as events via webhooks
2. **Platform-Agnostic**: Adapter pattern allows supporting multiple e-commerce platforms
3. **Multi-Tenant**: Isolated data per customer with shared infrastructure
4. **AI-First**: Intelligence embedded at every layer, not bolted on
5. **Real-Time**: Live data sync via Convex, instant alerts and dashboard updates

## System Components

### 1. Event Ingestion Pipeline

```
E-commerce Platform → Webhook Endpoint → Signature Verification 
                                              ↓
                                     Event Normalization
                                              ↓
                                     Convex Event Store
```

**Webhook Endpoints** (`/api/webhooks/*`)
- Per-platform endpoints (e.g., `/api/webhooks/brink`, `/api/webhooks/shopify`)
- Verify webhook signatures using platform-specific secrets
- Log raw webhooks for debugging and replay
- Enqueue events for async processing

**Event Normalization Layer**
- Adapter pattern: one adapter per platform
- Transforms platform-specific payloads into unified event schema
- Extracts entities (Product, Order, InventoryLevel, etc.)
- Maintains original payload for reference

**Why This Approach?**
- Decouples ingestion from processing
- Makes adding new platforms straightforward
- Allows replaying/reprocessing events if schema changes
- Provides audit trail

### 2. Data Model & Storage (Convex)

**Base Event Schema**
```typescript
{
  id: string,
  tenant_id: string,        // Multi-tenant isolation
  source: string,           // "brink", "shopify", etc.
  event_type: string,       // "order.created", "inventory.updated"
  timestamp: number,
  payload: any,             // Original webhook payload
  normalized: {             // Extracted entities
    product?: Product,
    order?: Order,
    inventory?: InventoryLevel,
    review?: Review
  },
  processed: boolean,
  processed_at?: number
}
```

**Normalized Entities**
- `Product`: SKU, name, price, category, supplier, etc.
- `Order`: order_id, customer, items, total, status, timestamps
- `InventoryLevel`: SKU, location, quantity, reserved, available
- `Review`: product_id, rating, text, sentiment (AI-analyzed)
- `Alert`: type, severity, message, triggered_at, acknowledged

**Convex Tables**
- `events`: Raw + normalized events
- `products`: Current product catalog (denormalized for speed)
- `orders`: Order history
- `inventory_levels`: Real-time inventory state
- `reviews`: Product reviews with sentiment scores
- `alerts`: Active and historical alerts
- `tenants`: Customer/tenant configuration
- `notification_preferences`: Per-tenant alert settings

**Why Convex?**
- Real-time reactivity (dashboard updates instantly)
- Built-in auth, file storage, scheduled functions
- Serverless (no infrastructure to manage)
- TypeScript-first, great DX
- Automatic migrations

### 3. Integration Layer (Adapters)

Each platform gets an adapter implementing this interface:

```typescript
interface PlatformAdapter {
  verifySignature(req: Request): boolean;
  parseEvent(payload: any): NormalizedEvent;
  supportedEventTypes: string[];
}
```

**Brink Adapter** (Phase 1)
- Webhook event types: `order.created`, `inventory.updated`, `product.updated`, etc.
- API for backfill/sync
- Signature verification using Brink's webhook secret

**Shopify Adapter** (Phase 4)
- Webhook event types: `orders/create`, `inventory_levels/update`, etc.
- GraphQL Admin API for backfill
- HMAC signature verification

**WooCommerce Adapter** (Phase 4)
- REST API webhooks
- Event types: `order.created`, `product.updated`, etc.
- Signature verification via webhook secret

**Extensibility**: Adding a new platform = implement adapter + register webhook route

### 4. AI Agent Architecture

**Design Philosophy**: Multi-model routing based on task complexity

```
User Query / Scheduled Job
         ↓
    Agent Router
         ↓
    ┌────┴─────┬──────────┬──────────┐
    ▼          ▼          ▼          ▼
 Inventory  Sales     Product   Custom
 Monitor   Analyzer   Reviewer  Query
    ↓          ↓          ↓          ↓
   [Tool Access to Convex Data]
    ↓          ↓          ↓          ↓
  Alerts   Insights  Sentiment  Response
```

**Agent Capabilities (Tools)**
- `getInventoryLevels(sku?, low_stock_threshold?)`
- `getOrderTrends(period, group_by?)`
- `getProductPerformance(sku, metric)`
- `getRecentReviews(product_id?, min_rating?, max_rating?)`
- `createAlert(type, severity, message, metadata)`
- `sendNotification(channel, recipient, message)`

**Model Selection Strategy**
- **Routine analysis** (inventory checks, simple queries): GPT-4.1-mini ($0.40/1M tokens)
- **Complex reasoning** (trend analysis, forecasting): Claude Haiku 3.5 ($0.80/1M)
- **High-volume, simple tasks** (sentiment classification): Mistral Small ($0.10/1M)
- **Future**: Self-hosted Llama 3.3 70B for zero marginal cost at scale

**Vercel AI SDK Benefits**
- Unified interface across models
- Streaming responses
- Tool/function calling support
- Easy model swapping

**Scheduled Jobs** (Convex Cron)
- Every 15 min: Check inventory levels, trigger low-stock alerts
- Every 1 hour: Analyze sales trends, detect anomalies
- Daily at 9 AM: Generate performance digest
- Weekly: Product catalog health check

### 5. Multi-Tenant Design

**Isolation Strategy**
- All Convex queries filtered by `tenant_id`
- API keys tied to tenant
- Webhook secrets per tenant-platform combination
- Row-level security via Convex query filters

**Tenant Configuration**
```typescript
{
  tenant_id: string,
  name: string,
  platforms: [
    {
      platform: "brink",
      api_key: string,
      webhook_secret: string,
      enabled: boolean
    }
  ],
  notification_settings: {
    email: string[],
    slack_webhook?: string,
    alert_thresholds: {
      low_stock: number,
      high_cancellation_rate: number
    }
  }
}
```

**Scaling Considerations**
- Convex handles multi-tenancy well up to ~1000s of tenants
- For massive scale: shard by tenant_id or move to dedicated Convex deployments per tenant tier

### 6. Alert & Notification System

**Alert Types**
- `inventory.low_stock`: SKU below threshold
- `inventory.overstock`: SKU above healthy level
- `sales.sudden_drop`: Significant decrease in sales velocity
- `sales.unusual_spike`: Potential fraud or viral moment
- `order.fulfillment_delay`: Orders stuck in processing
- `product.rating_drop`: Product rating fell significantly
- `product.negative_reviews`: Cluster of low-rated reviews

**Delivery Channels**
- Email (SendGrid/Resend)
- Slack (incoming webhooks)
- Custom webhooks (POST to tenant-provided URL)
- In-app notifications (real-time via Convex)

**Alert Lifecycle**
1. Agent detects condition → creates Alert record
2. Notification service picks up new alerts
3. Delivers via configured channels
4. User can acknowledge/dismiss in dashboard
5. Historical alerts retained for analysis

### 7. Frontend Architecture

**Next.js 16 App Router Structure**
```
app/
├── (auth)/
│   ├── login/
│   └── signup/
├── dashboard/
│   ├── page.tsx              # Overview metrics
│   ├── inventory/
│   ├── orders/
│   ├── products/
│   └── alerts/
├── chat/
│   └── page.tsx              # AI chat interface
├── api/
│   ├── webhooks/
│   │   ├── brink/route.ts
│   │   └── shopify/route.ts
│   ├── events/
│   │   └── ingest/route.ts
│   └── chat/route.ts         # AI chat endpoint (streaming)
└── settings/
    └── notifications/
```

**Real-Time Dashboard**
- Convex React hooks for live data subscriptions
- Auto-updates when new events arrive
- Charts: Recharts or Chart.js
- Filters: date range, product category, SKU

**Chat Interface**
- Vercel AI SDK `useChat` hook
- Streaming responses
- Message history stored in Convex
- Inline data visualizations in responses

## Technology Decisions

### Why Next.js?
- Best-in-class React framework
- Excellent Vercel deployment experience
- App Router for modern patterns
- API routes for webhooks

### Why Convex?
- Real-time by default
- Serverless functions + DB in one
- TypeScript-native
- Fantastic for dashboards and chat apps
- Cron scheduling built-in

### Why Vercel AI SDK?
- Model-agnostic
- Streaming support
- Tool calling (function calling)
- Great Next.js integration

### Why Multi-Model?
- Cost optimization: use cheap models where possible
- Quality where it matters: complex reasoning on stronger models
- Flexibility: swap models as pricing/capabilities change

## Security Considerations

1. **Webhook Verification**: Always verify signatures before processing
2. **API Key Rotation**: Support key rotation without downtime
3. **Tenant Isolation**: Never leak data across tenants
4. **Rate Limiting**: Protect webhook endpoints from abuse
5. **Secrets Management**: Use environment variables, never commit secrets
6. **Audit Logging**: Log all sensitive operations (alert creation, config changes)

## Future Enhancements

- **Edge Functions**: Move webhook ingestion to Vercel Edge for lower latency
- **Event Replay**: Admin UI to replay events (useful after schema migrations)
- **Custom Metrics**: Allow tenants to define custom KPIs and alerts
- **Embeddings Search**: Semantic search over products and reviews
- **Forecasting Models**: Train custom forecasting models per tenant
- **Mobile App**: React Native app for alerts and quick insights

---

**Last Updated**: 2026-02-17
