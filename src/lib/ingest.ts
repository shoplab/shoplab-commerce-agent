import { createHash, timingSafeEqual } from "node:crypto";
import type { NormalizedEvent, PlatformAdapter } from "@/lib/adapters/types";

export interface IngestEvent {
  tenant_id: string;
  source: string;
  event_type: string;
  timestamp: number;
  raw_payload: unknown;
  normalized?: NormalizedEvent["normalized"];
  /** Also update the denormalized tables (products, orders, ...) from `normalized`. */
  process: boolean;
}

/** Constant-time comparison of two secrets of any length. */
export function secretsMatch(given: string, expected: string): boolean {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(given), digest(expected));
}

/**
 * Checks a platform webhook signature. A missing signature, or one the
 * adapter cannot compare, is invalid.
 */
export function isValidWebhookSignature(
  adapter: PlatformAdapter,
  body: string,
  signature: string,
  secret: string
): boolean {
  if (!signature) return false;
  try {
    return adapter.verifySignature(body, signature, secret);
  } catch {
    return false;
  }
}

function getIngestUrl(): string {
  // Convex serves HTTP actions from the deployment's `.convex.site` host.
  const siteUrl =
    process.env.CONVEX_SITE_URL ??
    process.env.NEXT_PUBLIC_CONVEX_URL?.replace(/\.convex\.cloud$/, ".convex.site");
  if (!siteUrl) {
    throw new Error("CONVEX_SITE_URL or NEXT_PUBLIC_CONVEX_URL must be set");
  }
  return `${siteUrl.replace(/\/$/, "")}/ingest`;
}

/**
 * Writes an event to Convex through the secret-protected `/ingest` HTTP
 * action (`convex/http.ts`). The Convex write functions are internal, so this
 * is the only way for a server route to write tenant data without a user.
 * Call it only after authenticating the sender.
 */
export async function ingestEvent(event: IngestEvent): Promise<string> {
  const secret = process.env.CONVEX_INGEST_SECRET;
  if (!secret) {
    throw new Error("CONVEX_INGEST_SECRET is not configured");
  }

  const response = await fetch(getIngestUrl(), {
    method: "POST",
    headers: {
      authorization: `Bearer ${secret}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(event),
  });
  if (!response.ok) {
    throw new Error(`Convex ingest failed with status ${response.status}`);
  }

  const result: unknown = await response.json();
  if (
    typeof result !== "object" ||
    result === null ||
    !("eventId" in result) ||
    typeof result.eventId !== "string"
  ) {
    throw new Error("Convex ingest returned an unexpected response");
  }
  return result.eventId;
}
