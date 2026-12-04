import { tool, type InferUITools, type UIDataTypes, type UIMessage } from "ai";
import { z } from "zod/v4";
import { api } from "../../../convex/_generated/api";
import type { TenantSession } from "@/lib/tenant";

/** UI message shape of the chat, typed with the agent tools. */
export type AgentUIMessage = UIMessage<
  unknown,
  UIDataTypes,
  InferUITools<ReturnType<typeof createAgentTools>>
>;

/**
 * Builds the chat tools for one request.
 *
 * Every tool closes over the session's Convex client, which acts as the
 * signed-in user, so Convex scopes each call to the server-derived tenant.
 * No tool accepts a tenant in its input: the model cannot choose one.
 */
export function createAgentTools({ convex }: TenantSession) {
  return {
    getInventoryLevels: tool({
      description:
        "Get current inventory levels, optionally filtered by SKU. Returns quantity, available, reserved amounts and low stock threshold.",
      inputSchema: z.object({
        sku: z.string().optional().describe("Optional SKU to filter by"),
      }),
      execute: async ({ sku }) => {
        if (sku) {
          const item = await convex.query(api.inventory.getBySku, { sku });
          return item ? [item] : [];
        }
        return await convex.query(api.inventory.getByTenant, { limit: 100 });
      },
    }),

    getOrderTrends: tool({
      description:
        "Get order trends over a time period. Returns daily order counts and revenue. Useful for analyzing sales patterns.",
      inputSchema: z.object({
        days: z
          .number()
          .default(30)
          .describe("Number of days to look back (default 30)"),
      }),
      execute: async ({ days }) => {
        return await convex.query(api.orders.getOrderTrends, { days });
      },
    }),

    getProductPerformance: tool({
      description:
        "Get product information and performance metrics including price, category, and inventory. Useful for analyzing individual products.",
      inputSchema: z.object({
        sku: z.string().describe("Product SKU to look up"),
      }),
      execute: async ({ sku }) => {
        const [product, inventory, reviews] = await Promise.all([
          convex.query(api.products.getBySku, { sku }),
          convex.query(api.inventory.getBySku, { sku }),
          convex.query(api.reviews.getByProduct, { sku, limit: 10 }),
        ]);

        return {
          product,
          inventory,
          reviews: reviews.map((r) => ({
            rating: r.rating,
            sentiment: r.sentiment,
            text: r.text.substring(0, 200),
          })),
          averageRating:
            reviews.length > 0
              ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
              : null,
        };
      },
    }),

    getRecentReviews: tool({
      description:
        "Get recent product reviews, optionally filtered by product SKU. Includes sentiment analysis results.",
      inputSchema: z.object({
        sku: z.string().optional().describe("Optional product SKU to filter by"),
        limit: z.number().default(20).describe("Max number of reviews to return"),
      }),
      execute: async ({ sku, limit }) => {
        if (sku) {
          return await convex.query(api.reviews.getByProduct, { sku, limit });
        }
        return await convex.query(api.reviews.getByTenant, { limit });
      },
    }),

    createAlert: tool({
      description:
        "Create a new alert. Use this when you detect an issue that needs attention (low stock, sales anomaly, etc).",
      inputSchema: z.object({
        type: z
          .string()
          .describe(
            "Alert type: inventory.low_stock, inventory.overstock, sales.sudden_drop, sales.unusual_spike, order.fulfillment_delay, product.rating_drop, product.negative_reviews"
          ),
        severity: z.enum(["info", "warning", "critical"]),
        title: z.string().describe("Short alert title"),
        message: z.string().describe("Detailed alert message"),
        entity_type: z
          .string()
          .optional()
          .describe("Related entity type: product, order, inventory"),
        entity_id: z.string().optional().describe("Related entity ID or SKU"),
      }),
      execute: async ({
        type,
        severity,
        title,
        message,
        entity_type,
        entity_id,
      }) => {
        const alertId = await convex.mutation(api.alerts.create, {
          type,
          severity,
          title,
          message,
          entity_type,
          entity_id,
        });
        return { alertId, status: "created" };
      },
    }),

    getRevenueStats: tool({
      description:
        "Get revenue statistics over a time period. Returns total revenue, order count, and average order value.",
      inputSchema: z.object({
        days: z
          .number()
          .default(30)
          .describe("Number of days to look back (default 30)"),
      }),
      execute: async ({ days }) => {
        const since = Date.now() - days * 24 * 60 * 60 * 1000;
        return await convex.query(api.orders.getRevenue, { since });
      },
    }),

    getInventoryHealth: tool({
      description:
        "Get an overview of inventory health. Returns counts of healthy, low stock, and out of stock items.",
      inputSchema: z.object({}),
      execute: async () => {
        return await convex.query(api.inventory.getHealthSummary, {});
      },
    }),

    getReviewSentiment: tool({
      description:
        "Get review sentiment summary. Shows positive/negative/neutral counts and average rating.",
      inputSchema: z.object({}),
      execute: async () => {
        return await convex.query(api.reviews.getSentimentSummary, {});
      },
    }),
  };
}
