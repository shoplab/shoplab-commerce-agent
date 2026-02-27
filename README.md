# SHOPLAB Commerce Agent

AI-powered e-commerce operations platform — monitor inventory, orders, and sales with intelligent agents.

## Overview

ShopLab Commerce Agent is a multi-tenant, event-driven platform that connects to e-commerce backends (Brink Commerce, Shopify, WooCommerce) via webhooks, normalizes events into a unified data model, and uses AI agents to monitor operations, surface insights, and trigger alerts.

### Key Features

- **Webhook Ingestion** — Receive and verify webhooks from Brink, Shopify, and WooCommerce with HMAC signature verification
- **Event Normalization** — Adapter pattern transforms platform-specific payloads into a unified schema
- **Real-time Dashboard** — Overview, inventory, orders, products, and alerts views powered by Convex
- **AI Chat Agent** — Ask questions about your e-commerce data with streaming responses and multi-model routing
- **Smart Alerts** — Automated inventory monitoring, sales trend analysis, and review sentiment tracking
- **Multi-tenant** — Tenant isolation on all data with Clerk authentication and per-tenant onboarding

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 + shadcn/ui |
| Backend | Convex (real-time database, cron jobs) |
| Auth | Clerk |
| AI | Vercel AI SDK + OpenAI / Anthropic / Mistral |
| Charts | Recharts |
| Package Manager | pnpm |

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts          # AI chat streaming endpoint
│   │   ├── events/ingest/route.ts # Generic event ingestion
│   │   └── webhooks/              # Platform-specific webhook handlers
│   │       ├── brink/route.ts
│   │       ├── shopify/route.ts
│   │       └── woocommerce/route.ts
│   ├── dashboard/                 # Dashboard pages
│   │   ├── page.tsx               # Overview
│   │   ├── inventory/page.tsx
│   │   ├── orders/page.tsx
│   │   ├── products/page.tsx
│   │   └── alerts/page.tsx
│   ├── chat/page.tsx              # AI chat interface
│   ├── settings/page.tsx          # Notification & platform settings
│   ├── onboarding/page.tsx        # Tenant onboarding flow
│   └── (auth)/                    # Login & signup
├── components/
│   ├── ui/                        # shadcn/ui primitives
│   ├── dashboard/                 # Dashboard-specific components
│   └── chat/                      # Chat interface
├── lib/
│   ├── adapters/                  # Platform adapters (Brink, Shopify, WooCommerce)
│   ├── agents/                    # AI model router & tools
│   ├── notifications/             # Slack, email, webhook notifications
│   ├── rate-limit.ts
│   └── utils.ts
convex/
├── schema.ts                      # Database schema (10 tables)
├── events.ts                      # Event storage & queries
├── products.ts, orders.ts, ...    # Entity CRUD
├── agentJobs.ts                   # Background AI jobs
└── crons.ts                       # Scheduled tasks
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- A [Convex](https://convex.dev) account
- A [Clerk](https://clerk.com) account
- At least one AI provider API key (OpenAI, Anthropic, or Mistral)

### Setup

1. **Clone and install dependencies**

   ```bash
   git clone <repo-url>
   cd shoplab-commerce-agent
   pnpm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Fill in your API keys and secrets — see `.env.example` for all required variables.

3. **Initialize Convex**

   ```bash
   npx convex dev
   ```

   This creates your Convex project, generates TypeScript types, and starts the dev sync. Keep it running in a separate terminal.

4. **Start the dev server**

   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

5. **Set up Clerk**

   Configure your Clerk application with the sign-in/sign-up URLs from `.env.example`. Add your Clerk keys to `.env.local`.

### Webhook Setup

Point your e-commerce platform's webhooks to:

| Platform | Endpoint |
|----------|----------|
| Brink Commerce | `https://your-domain/api/webhooks/brink` |
| Shopify | `https://your-domain/api/webhooks/shopify` |
| WooCommerce | `https://your-domain/api/webhooks/woocommerce` |
| Generic | `https://your-domain/api/events/ingest` (requires `x-api-key` header) |

Each platform webhook verifies signatures using the corresponding `*_WEBHOOK_SECRET` env var.

## AI Agent

The AI chat agent uses multi-model routing based on query complexity:

| Complexity | Model | Use Case |
|-----------|-------|----------|
| Simple | Mistral Small | Stock checks, basic lookups |
| Medium | GPT-4.1 mini | Trend analysis, comparisons |
| Complex | Claude 3.5 Haiku | Strategic recommendations, multi-step analysis |

Available tools: inventory levels, order trends, product performance, revenue stats, review sentiment, alert creation.

## Cron Jobs

| Job | Schedule | Description |
|-----|----------|-------------|
| Inventory Check | Every 15 min | Flags low-stock items |
| Sales Trends | Every hour | Analyzes order velocity |
| Daily Digest | 9:00 AM UTC | Summary of key metrics |
| Weekly Catalog Health | Monday 9:00 AM UTC | Product catalog audit |

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Data Model](docs/DATA-MODEL.md)
- [Agent Strategy](docs/AGENT-STRATEGY.md)
- [Roadmap](docs/ROADMAP.md)

## License

Private — All rights reserved.
