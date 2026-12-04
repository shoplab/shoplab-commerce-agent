import { NextRequest, NextResponse } from "next/server";
import { getAdapter } from "@/lib/adapters";
import { ingestEvent, isValidWebhookSignature } from "@/lib/ingest";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-shopify-hmac-sha256") ?? "";
    const tenantId = request.headers.get("x-tenant-id") ?? "";
    const topic = request.headers.get("x-shopify-topic") ?? "";

    if (!tenantId) {
      return NextResponse.json(
        { error: "Missing x-tenant-id header" },
        { status: 400 }
      );
    }

    if (!topic) {
      return NextResponse.json(
        { error: "Missing x-shopify-topic header" },
        { status: 400 }
      );
    }

    const adapter = getAdapter("shopify");
    const webhookSecret = process.env.SHOPIFY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("SHOPIFY_WEBHOOK_SECRET is not configured");
      return NextResponse.json(
        { error: "Webhook is not configured" },
        { status: 500 }
      );
    }

    if (!isValidWebhookSignature(adapter, body, signature, webhookSecret)) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 401 }
      );
    }

    const payload: unknown = JSON.parse(body);
    const normalized = adapter.parseEvent(topic, payload);

    const eventId = await ingestEvent({
      tenant_id: tenantId,
      source: "shopify",
      event_type: normalized.event_type,
      timestamp: normalized.timestamp,
      raw_payload: payload,
      normalized: normalized.normalized,
      process: true,
    });

    return NextResponse.json({ success: true, eventId });
  } catch (error) {
    console.error("Shopify webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
