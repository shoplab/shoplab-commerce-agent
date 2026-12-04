/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as agentJobs from "../agentJobs.js";
import type * as alerts from "../alerts.js";
import type * as crons from "../crons.js";
import type * as customers from "../customers.js";
import type * as events from "../events.js";
import type * as inventory from "../inventory.js";
import type * as notificationPreferences from "../notificationPreferences.js";
import type * as orders from "../orders.js";
import type * as products from "../products.js";
import type * as reviews from "../reviews.js";
import type * as tenants from "../tenants.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  agentJobs: typeof agentJobs;
  alerts: typeof alerts;
  crons: typeof crons;
  customers: typeof customers;
  events: typeof events;
  inventory: typeof inventory;
  notificationPreferences: typeof notificationPreferences;
  orders: typeof orders;
  products: typeof products;
  reviews: typeof reviews;
  tenants: typeof tenants;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
