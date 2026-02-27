import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    clerk_org_id: v.optional(v.string()),
    name: v.string(),
    email: v.string(),
    plan: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("tenants", {
      ...args,
      platforms: [],
      notification_settings: {
        email: [args.email],
        alert_thresholds: {
          low_stock: 10,
          high_cancellation_rate: 0.1,
        },
      },
      onboarding_completed: false,
      created_at: Date.now(),
    });
  },
});

export const getByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tenants")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();
  },
});

export const getByClerkOrg = query({
  args: { clerk_org_id: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tenants")
      .withIndex("by_clerk_org", (q) => q.eq("clerk_org_id", args.clerk_org_id))
      .first();
  },
});

export const getById = query({
  args: { tenantId: v.id("tenants") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.tenantId);
  },
});

export const addPlatform = mutation({
  args: {
    tenantId: v.id("tenants"),
    platform: v.string(),
    api_key: v.string(),
    webhook_secret: v.string(),
  },
  handler: async (ctx, args) => {
    const tenant = await ctx.db.get(args.tenantId);
    if (!tenant) throw new Error("Tenant not found");

    const platforms = [...tenant.platforms];
    const existingIdx = platforms.findIndex((p) => p.platform === args.platform);
    const config = {
      platform: args.platform,
      api_key: args.api_key,
      webhook_secret: args.webhook_secret,
      enabled: true,
    };

    if (existingIdx >= 0) {
      platforms[existingIdx] = config;
    } else {
      platforms.push(config);
    }

    await ctx.db.patch(args.tenantId, { platforms });
  },
});

export const updateNotificationSettings = mutation({
  args: {
    tenantId: v.id("tenants"),
    email: v.optional(v.array(v.string())),
    slack_webhook: v.optional(v.string()),
    custom_webhook: v.optional(v.string()),
    low_stock_threshold: v.optional(v.number()),
    high_cancellation_rate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const tenant = await ctx.db.get(args.tenantId);
    if (!tenant) throw new Error("Tenant not found");

    const settings = { ...tenant.notification_settings };
    if (args.email) settings.email = args.email;
    if (args.slack_webhook !== undefined) settings.slack_webhook = args.slack_webhook;
    if (args.custom_webhook !== undefined) settings.custom_webhook = args.custom_webhook;
    if (args.low_stock_threshold !== undefined) {
      settings.alert_thresholds = {
        ...settings.alert_thresholds,
        low_stock: args.low_stock_threshold,
      };
    }
    if (args.high_cancellation_rate !== undefined) {
      settings.alert_thresholds = {
        ...settings.alert_thresholds,
        high_cancellation_rate: args.high_cancellation_rate,
      };
    }

    await ctx.db.patch(args.tenantId, { notification_settings: settings });
  },
});

export const completeOnboarding = mutation({
  args: { tenantId: v.id("tenants") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.tenantId, { onboarding_completed: true });
  },
});
