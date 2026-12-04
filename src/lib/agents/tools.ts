import { tool } from "ai";
import { z } from "zod/v4";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../convex/_generated/api";

function getConvex() {
  return new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
}

export const agentTools = {
  getInventoryLevels: tool({
    description:
      "Get current inventory levels for a tenant, optionally filtered by SKU. Returns quantity, available, reserved amounts and low stock threshold.",
    inputSchema: z.object({
      tenant_id: z.string().describe("The tenant ID"),
      sku: z.string().optional().describe("Optional SKU to filter by"),
    }),
    execute: async ({ tenant_id, sku }) => {
      const convex = getConvex();
      if (sku) {
        const item = await convex.query(api.inventory.getBySku, {
          tenant_id,
          sku,
        });
        return item ? [item] : [];
      }
      return await convex.query(api.inventory.getByTenant, {
        tenant_id,
        limit: 100,
      });
    },
  }),

  getOrderTrends: tool({
    description:
      "Get order trends over a time period. Returns daily order counts and revenue. Useful for analyzing sales patterns.",
    inputSchema: z.object({
      tenant_id: z.string().describe("The tenant ID"),
      days: z
        .number()
        .default(30)
        .describe("Number of days to look back (default 30)"),
    }),
    execute: async ({ tenant_id, days }) => {
      const convex = getConvex();
      return await convex.query(api.orders.getOrderTrends, {
        tenant_id,
        days,
      });
    },
  }),

  getProductPerformance: tool({
    description:
      "Get product information and performance metrics including price, category, and inventory. Useful for analyzing individual products.",
    inputSchema: z.object({
      tenant_id: z.string().describe("The tenant ID"),
      sku: z.string().describe("Product SKU to look up"),
    }),
    execute: async ({ tenant_id, sku }) => {
      const convex = getConvex();
      const [product, inventory, reviews] = await Promise.all([
        convex.query(api.products.getBySku, { tenant_id, sku }),
        convex.query(api.inventory.getBySku, { tenant_id, sku }),
        convex.query(api.reviews.getByProduct, {
          tenant_id,
          sku,
          limit: 10,
        }),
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
      "Get recent product reviews for a tenant, optionally filtered by product SKU. Includes sentiment analysis results.",
    inputSchema: z.object({
      tenant_id: z.string().describe("The tenant ID"),
      sku: z.string().optional().describe("Optional product SKU to filter by"),
      limit: z.number().default(20).describe("Max number of reviews to return"),
    }),
    execute: async ({ tenant_id, sku, limit }) => {
      const convex = getConvex();
      if (sku) {
        return await convex.query(api.reviews.getByProduct, {
          tenant_id,
          sku,
          limit,
        });
      }
      return await convex.query(api.reviews.getByTenant, {
        tenant_id,
        limit,
      });
    },
  }),

  createAlert: tool({
    description:
      "Create a new alert for the tenant. Use this when you detect an issue that needs attention (low stock, sales anomaly, etc).",
    inputSchema: z.object({
      tenant_id: z.string().describe("The tenant ID"),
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
      tenant_id,
      type,
      severity,
      title,
      message,
      entity_type,
      entity_id,
    }) => {
      const convex = getConvex();
      const alertId = await convex.mutation(api.alerts.create, {
        tenant_id,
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
      "Get revenue statistics for a tenant over a time period. Returns total revenue, order count, and average order value.",
    inputSchema: z.object({
      tenant_id: z.string().describe("The tenant ID"),
      days: z
        .number()
        .default(30)
        .describe("Number of days to look back (default 30)"),
    }),
    execute: async ({ tenant_id, days }) => {
      const convex = getConvex();
      const since = Date.now() - days * 24 * 60 * 60 * 1000;
      return await convex.query(api.orders.getRevenue, { tenant_id, since });
    },
  }),

  getInventoryHealth: tool({
    description:
      "Get an overview of inventory health for a tenant. Returns counts of healthy, low stock, and out of stock items.",
    inputSchema: z.object({
      tenant_id: z.string().describe("The tenant ID"),
    }),
    execute: async ({ tenant_id }) => {
      const convex = getConvex();
      return await convex.query(api.inventory.getHealthSummary, { tenant_id });
    },
  }),

  getReviewSentiment: tool({
    description:
      "Get review sentiment summary for a tenant. Shows positive/negative/neutral counts and average rating.",
    inputSchema: z.object({
      tenant_id: z.string().describe("The tenant ID"),
    }),
    execute: async ({ tenant_id }) => {
      const convex = getConvex();
      return await convex.query(api.reviews.getSentimentSummary, { tenant_id });
    },
  }),
};
