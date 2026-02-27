import type { PlatformAdapter } from "./types";
import { brinkAdapter } from "./brink";
import { shopifyAdapter } from "./shopify";
import { woocommerceAdapter } from "./woocommerce";

export type { PlatformAdapter, NormalizedEvent } from "./types";

const adapters: Record<string, PlatformAdapter> = {
  brink: brinkAdapter,
  shopify: shopifyAdapter,
  woocommerce: woocommerceAdapter,
};

export function getAdapter(platform: string): PlatformAdapter {
  const adapter = adapters[platform];
  if (!adapter) {
    throw new Error(`Unknown platform: ${platform}. Supported: ${Object.keys(adapters).join(", ")}`);
  }
  return adapter;
}

export function getSupportedPlatforms(): string[] {
  return Object.keys(adapters);
}
