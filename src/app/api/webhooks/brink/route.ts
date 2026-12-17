import { NextRequest, NextResponse } from "next/server";
import { getAdapter } from "@/lib/adapters";
import { ingestEvent, isValidWebhookSignature } from "@/lib/ingest";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-brink-signature") ?? "";
    const tenantId = request.headers.get("x-tenant-id") ?? "";
    const eventType = request.headers.get("x-brink-event") ?? "";

    if (!tenantId) {
      return NextResponse.json(
        { error: "Missing x-tenant-id header" },
        { status: 400 }
      );
    }

    if (!eventType) {
      return NextResponse.json(
        { error: "Missing x-brink-event header" },
        { status: 400 }
      );
    }

    // Verify webhook signature
    const adapter = getAdapter("brink");
    const webhookSecret = process.env.BRINK_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("BRINK_WEBHOOK_SECRET is not configured");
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
    const normalized = adapter.parseEvent(eventType, payload);

    // Store the event in Convex and update the denormalized state
    const eventId = await ingestEvent({
      tenant_id: tenantId,
      source: "brink",
      event_type: normalized.event_type,
      timestamp: normalized.timestamp,
      raw_payload: payload,
      normalized: normalized.normalized,
      process: true,
    });

    return NextResponse.json({ success: true, eventId });
  } catch (error) {
    console.error("Brink webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
