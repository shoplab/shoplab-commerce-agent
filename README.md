# SHOPLAB Commerce Agent

> AI-powered e-commerce operations agent — your digital operations team

## Vision

ShopLab Commerce Agent acts as a complete e-commerce operations team, proactively monitoring your inventory, orders, product data, and sales trends. It ingests data from multiple e-commerce platforms via webhooks, analyzes patterns, detects anomalies, and delivers actionable insights and alerts when you need them.

Think of it as having a 24/7 analyst, inventory manager, and customer success specialist—all powered by AI.

## Features (Planned)

### 📊 Intelligent Monitoring
- **Inventory Intelligence**: Low stock alerts, overstock warnings, SKU velocity tracking
- **Sales Forecasting**: Trend analysis, demand prediction, seasonal pattern recognition
- **Order Anomalies**: Unusual order patterns, potential fraud detection, fulfillment delays
- **Product Performance**: Review sentiment analysis, rating trends, catalog health checks

### 🔔 Proactive Alerts
- Multi-channel delivery (Email, Slack, webhooks)
- Customizable thresholds and notification preferences
- Smart alert prioritization (urgent vs. informational)
- Daily/weekly digest reports

### 💬 Conversational Interface
- Chat with your data: ask about inventory, sales, or trends
- Natural language queries powered by AI
- Real-time dashboard with live metrics
- Historical analysis and comparative insights

### 🔌 Multi-Platform Integration
- **Brink Commerce** (Phase 1)
- **Shopify** (Phase 4)
- **WooCommerce** (Phase 4)
- Extensible adapter pattern for future platforms

## Tech Stack

- **Frontend**: Next.js 16 with App Router
- **Backend**: Convex (real-time data sync, serverless functions)
- **AI/Agent**: Vercel AI SDK with multi-model routing
- **Models**: 
  - GPT-4.1-mini (routine analysis)
  - Claude Haiku 3.5 (complex reasoning)
  - Mistral Small (cost-optimized tasks)
- **Deployment**: Vercel (frontend + serverless)

## Architecture Overview

```
┌─────────────────┐
│  E-commerce     │
│  Platforms      │
│  (Brink, etc.)  │
└────────┬────────┘
         │ Webhooks
         ▼
┌─────────────────────────────────────┐
│   Webhook Ingestion Layer           │
│   - /api/webhooks/brink             │
│   - /api/webhooks/shopify (future)  │
│   - Signature verification          │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│   Event Normalization Layer         │
│   - Adapter pattern per platform    │
│   - Unified event schema            │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│   Convex Backend                    │
│   - Event store (multi-tenant)      │
│   - Normalized data models          │
│   - Real-time queries               │
└────────┬────────────────────────────┘
         │
         ├──────────────────────────────┐
         ▼                              ▼
┌──────────────────┐         ┌──────────────────┐
│  AI Agent Layer  │         │  Dashboard UI    │
│  - Analysis      │         │  - Real-time     │
│  - Monitoring    │         │  - Chat interface│
│  - Alerts        │         │  - Metrics       │
└──────────────────┘         └──────────────────┘
```

## Getting Started

_Coming soon: Setup instructions once initial implementation is complete._

### Prerequisites
- Node.js 18+
- pnpm (recommended)
- Convex account
- Vercel account (for deployment)

### Installation
```bash
# Clone the repo
git clone https://github.com/afugah/shoplab-commerce-agent.git
cd shoplab-commerce-agent

# Install dependencies
pnpm install

# Set up Convex
npx convex dev

# Run development server
pnpm dev
```

## Roadmap Summary

### Phase 1: Foundation (4 weeks)
Event ingestion API, normalized data model, Brink Commerce integration

### Phase 2: Intelligence (4 weeks)
Agent framework, proactive monitoring, alert system

### Phase 3: Interface (4 weeks)
Real-time dashboard, chat UI, notification preferences

### Phase 4: Scale (4 weeks)
Shopify + WooCommerce integration, multi-tenant architecture, production deployment

**Full roadmap**: See [ROADMAP.md](docs/ROADMAP.md)

## Documentation

- [Architecture Details](ARCHITECTURE.md) — System design, data flow, technical decisions
- [Data Model](docs/DATA-MODEL.md) — Event schemas, normalized entities
- [Agent Strategy](docs/AGENT-STRATEGY.md) — AI model selection, cost optimization
- [Brink Integration](docs/BRINK-INTEGRATION.md) — Brink Commerce API research
- [Roadmap](docs/ROADMAP.md) — Development phases and milestones

## Contributing

This is currently a private project under active development. Contribution guidelines will be added once the initial implementation is complete.

## License

Proprietary — © 2026 ShopLab

---

**Built with ❤️ by the ShopLab team**
