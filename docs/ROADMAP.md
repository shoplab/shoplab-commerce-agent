# Development Roadmap

## Overview

ShopLab Commerce Agent will be built in 4 phases over 16 weeks, focusing on delivering value incrementally while establishing a scalable foundation.

## Phase 1: Foundation (Weeks 1-4)

**Goal**: Build the event ingestion pipeline and Brink Commerce integration

### Deliverables
- ✅ Event ingestion API (`POST /api/events/ingest`)
- ✅ Brink Commerce webhook handler (`POST /api/webhooks/brink`)
- ✅ Event normalization layer (adapter pattern)
- ✅ Convex backend with core data models
- ✅ Webhook signature verification
- ✅ Multi-tenant data model
- ✅ Basic event storage and retrieval
- ✅ Documentation (data model, API)

### Success Criteria
- Successfully receive and store events from Brink Commerce
- Normalized data queryable in Convex
- Webhook signature verification working
- At least 3 event types supported (inventory, orders, products)

### Tasks Breakdown

**Week 1: Project Setup & Core Infrastructure**
- Set up Next.js 16 project with TypeScript
- Configure Convex backend
- Define base event schema
- Implement `POST /api/events/ingest` endpoint
- Set up tenant management

**Week 2: Brink Integration Research & Implementation**
- Research Brink Commerce webhook events
- Document Brink API capabilities
- Implement Brink adapter (event normalization)
- Implement `POST /api/webhooks/brink` endpoint
- Add webhook signature verification

**Week 3: Data Model & Storage**
- Implement Convex table schemas
- Build event processing pipeline
- Create state derivation logic (events → current state)
- Add indexes for efficient querying
- Write data migration utilities

**Week 4: Testing & Documentation**
- Write unit tests for adapters
- Integration tests for webhook handling
- End-to-end test: Brink webhook → stored data
- Document API endpoints
- Document data model and schemas
- Write deployment guide

## Phase 2: Intelligence (Weeks 5-8)

**Goal**: Implement AI agent framework with proactive monitoring and alerts

### Deliverables
- ✅ Agent framework with Vercel AI SDK
- ✅ Tool system for querying Convex data
- ✅ Inventory monitoring agent (low stock alerts)
- ✅ Sales trend analysis agent
- ✅ Product review sentiment analysis
- ✅ Alert creation and management system
- ✅ Notification delivery (email, Slack)
- ✅ Scheduled analysis jobs (Convex cron)

### Success Criteria
- Agent can query inventory and detect low stock
- Sales trends analyzed and reported
- Alerts generated and delivered successfully
- Scheduled jobs running reliably
- Model routing working (cheap models for simple tasks)

### Tasks Breakdown

**Week 5: Agent Framework**
- Evaluate agent frameworks (Vercel AI SDK vs. LangGraph)
- Implement base agent architecture
- Build tool system (Convex data access)
- Implement model routing logic
- Set up prompt templates

**Week 6: Monitoring Agents**
- Inventory monitoring: low stock detection
- Sales trend analysis: velocity, growth, anomalies
- Order monitoring: fulfillment delays, cancellation spikes
- Review sentiment analysis (Mistral Small for cost)

**Week 7: Alert System**
- Alert data model and storage
- Alert creation logic
- Notification delivery system (email via Resend/SendGrid)
- Slack webhook integration
- Alert acknowledgment and resolution

**Week 8: Scheduled Jobs & Optimization**
- Convex cron jobs for periodic analysis
- Model routing optimization (cost tracking)
- Alert deduplication
- Performance tuning
- Testing and validation

## Phase 3: Interface (Weeks 9-12)

**Goal**: Build user-facing dashboard and chat interface

### Deliverables
- ✅ Real-time dashboard with live metrics
- ✅ Inventory view (current levels, alerts)
- ✅ Orders view (recent orders, trends)
- ✅ Products view (catalog, performance)
- ✅ Alerts view (active, historical, acknowledgment)
- ✅ AI chat interface with streaming responses
- ✅ Authentication & tenant isolation
- ✅ Notification preferences UI
- ✅ Mobile-responsive design

### Success Criteria
- Dashboard updates in real-time when new events arrive
- Chat interface allows querying data naturally
- Users can configure alert thresholds and notification channels
- Authentication working, tenants isolated
- Works on mobile devices

### Tasks Breakdown

**Week 9: Dashboard Foundation**
- Design UI/UX (Figma or code-first)
- Set up Next.js App Router structure
- Implement authentication (Clerk or NextAuth)
- Build dashboard layout and navigation
- Implement overview/metrics page

**Week 10: Data Views**
- Inventory view with real-time updates (Convex subscriptions)
- Orders view with trends and charts
- Products view with performance metrics
- Alerts view with filtering and acknowledgment
- Charts and visualizations (Recharts)

**Week 11: Chat Interface**
- Implement chat UI (`/chat`)
- Integrate Vercel AI SDK `useChat` hook
- Streaming response rendering
- Message history persistence
- Inline data visualizations in chat responses

**Week 12: Settings & Polish**
- Notification preferences UI
- Alert threshold configuration
- Platform connection management (API keys, webhooks)
- Mobile responsiveness
- UI polish, error handling, loading states

## Phase 4: Scale (Weeks 13-16)

**Goal**: Add Shopify & WooCommerce support, multi-tenant architecture, production deployment

### Deliverables
- ✅ Shopify integration (webhooks + API)
- ✅ WooCommerce integration (webhooks + API)
- ✅ Multi-tenant data isolation and scaling
- ✅ Production deployment on Vercel
- ✅ Monitoring and observability (Sentry, Vercel Analytics)
- ✅ Performance optimization
- ✅ Customer onboarding flow
- ✅ Documentation for customers

### Success Criteria
- Successfully ingesting data from Shopify and WooCommerce
- Multi-tenant architecture handles 100+ tenants
- Production deployment stable and performant
- Monitoring and alerting for system health
- Customer onboarding process smooth

### Tasks Breakdown

**Week 13: Shopify Integration**
- Research Shopify Admin API and webhooks
- Implement Shopify adapter
- Implement `POST /api/webhooks/shopify` endpoint
- Test with Shopify test store
- Document Shopify setup for customers

**Week 14: WooCommerce Integration**
- Research WooCommerce REST API and webhooks
- Implement WooCommerce adapter
- Implement `POST /api/webhooks/woocommerce` endpoint
- Test with WooCommerce test site
- Document WooCommerce setup for customers

**Week 15: Multi-Tenant & Production Prep**
- Implement tenant isolation safeguards
- Add rate limiting and abuse prevention
- Set up monitoring (Sentry for errors, Vercel Analytics)
- Performance optimization (caching, query optimization)
- Load testing

**Week 16: Deployment & Launch**
- Production deployment on Vercel
- Customer onboarding flow (sign up, connect platform, configure)
- Customer-facing documentation
- Launch blog post / announcement
- Post-launch monitoring and bug fixes

## Post-Launch: Continuous Improvement

### Near-Term (Months 2-3)
- **Feedback Iteration**: Incorporate customer feedback
- **Additional Platforms**: BigCommerce, Magento
- **Advanced Alerts**: Custom alert rules, complex conditions
- **API for Customers**: Allow customers to query their data programmatically

### Mid-Term (Months 4-6)
- **Forecasting Models**: Train custom demand forecasting models
- **Embeddings Search**: Semantic search over products and reviews
- **Custom Metrics**: Allow tenants to define custom KPIs
- **Mobile App**: React Native app for alerts on the go

### Long-Term (Months 7-12)
- **Marketplace**: Alert templates and agent workflows shareable by community
- **White-Label**: Allow agencies to rebrand and resell
- **Enterprise Features**: SSO, advanced permissions, SLA guarantees
- **Self-Hosted Option**: On-premise deployment for large enterprises

## Milestones & Timeline

```
┌──────────────────────────────────────────────────────────────────┐
│                        16-Week Timeline                          │
├──────────────────────────────────────────────────────────────────┤
│ Weeks 1-4:   ████████████ Phase 1: Foundation                    │
│ Weeks 5-8:   ████████████ Phase 2: Intelligence                  │
│ Weeks 9-12:  ████████████ Phase 3: Interface                     │
│ Weeks 13-16: ████████████ Phase 4: Scale                         │
└──────────────────────────────────────────────────────────────────┘
```

### Key Milestones
- **Week 4**: First event successfully ingested from Brink ✅
- **Week 8**: First alert delivered to customer 🎯
- **Week 12**: Chat interface live, customers can ask questions 💬
- **Week 16**: Production launch with 3 platforms supported 🚀

## Risk Mitigation

### Technical Risks
- **Brink API Documentation**: Might be incomplete → Fallback: Reverse engineer from webhooks
- **Convex Scaling**: Unknown limits → Monitor early, plan migration to dedicated deployment if needed
- **Model Costs**: Higher than projected → Implement aggressive caching, more model routing

### Business Risks
- **Customer Adoption**: Low early interest → Focus on single customer (ShopLab internally first)
- **Platform Changes**: Brink/Shopify changes webhooks → Version API endpoints, support old + new
- **Competition**: Others building similar → Speed to market, focus on quality and UX

## Success Metrics

### Technical Metrics
- **Event Ingestion**: 99.9% success rate
- **Alert Latency**: < 5 minutes from event to notification
- **Dashboard Load Time**: < 2 seconds
- **Uptime**: 99.9%

### Business Metrics
- **Active Tenants**: 10 by end of Phase 3, 50 by end of Phase 4
- **Alerts Delivered**: 1,000+ per month
- **User Satisfaction**: NPS > 50

---

**Last Updated**: 2026-02-17
**Status**: Phase 1 in progress
