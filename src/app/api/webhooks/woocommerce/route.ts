import { NextRequest, NextResponse } from "next/server";
import { getAdapter } from "@/lib/adapters";
import { ingestEvent, isValidWebhookSignature } from "@/lib/ingest";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-wc-webhook-signature") ?? "";
    const tenantId = request.headers.get("x-tenant-id") ?? "";
    const topic = request.headers.get("x-wc-webhook-topic") ?? "";

    if (!tenantId) {
      return NextResponse.json(
        { error: "Missing x-tenant-id header" },
        { status: 400 }
      );
    }

    if (!topic) {
      return NextResponse.json(
        { error: "Missing x-wc-webhook-topic header" },
        { status: 400 }
      );
    }

    const adapter = getAdapter("woocommerce");
    const webhookSecret = process.env.WOOCOMMERCE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("WOOCOMMERCE_WEBHOOK_SECRET is not configured");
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
    // WooCommerce topic format: "action.resource" e.g. "order.created"
    const eventType = topic.includes(".") ? topic : `${topic}.created`;
    const normalized = adapter.parseEvent(eventType, payload);

    const eventId = await ingestEvent({
      tenant_id: tenantId,
      source: "woocommerce",
      event_type: normalized.event_type,
      timestamp: normalized.timestamp,
      raw_payload: payload,
      normalized: normalized.normalized,
      process: true,
    });

    return NextResponse.json({ success: true, eventId });
  } catch (error) {
    console.error("WooCommerce webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
