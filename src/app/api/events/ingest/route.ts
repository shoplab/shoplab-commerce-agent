import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { getAdapter } from "@/lib/adapters";
import type { NormalizedEvent } from "@/lib/adapters/types";
import { ingestEvent, secretsMatch } from "@/lib/ingest";

const requestSchema = z.object({
  tenant_id: z.string().min(1),
  source: z.string().min(1),
  event_type: z.string().min(1),
  payload: z.unknown().refine((value) => Boolean(value)),
});

export async function POST(request: NextRequest) {
  try {
    // Verify the API key before reading the body
    const apiKey = request.headers.get("x-api-key");
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing x-api-key header" },
        { status: 401 }
      );
    }

    const expectedApiKey = process.env.EVENTS_API_KEY;
    if (!expectedApiKey) {
      console.error("EVENTS_API_KEY is not configured");
      return NextResponse.json(
        { error: "Event ingestion is not configured" },
        { status: 500 }
      );
    }

    if (!secretsMatch(apiKey, expectedApiKey)) {
      return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
    }

    const parsed = requestSchema.safeParse(
      await request.json().catch(() => null)
    );
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Missing required fields: tenant_id, source, event_type, payload",
        },
        { status: 400 }
      );
    }
    const { tenant_id, source, event_type, payload } = parsed.data;

    // Try to normalize using the adapter if available
    let normalized: NormalizedEvent["normalized"] | undefined;
    try {
      const adapter = getAdapter(source);
      const event = adapter.parseEvent(event_type, payload);
      normalized = event.normalized;
    } catch {
      // If no adapter exists for this source, store raw without normalization
    }

    const eventId = await ingestEvent({
      tenant_id,
      source,
      event_type,
      timestamp: Date.now(),
      raw_payload: payload,
      normalized,
      process: false,
    });

    return NextResponse.json({ success: true, eventId });
  } catch (error) {
    console.error("Event ingestion error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
