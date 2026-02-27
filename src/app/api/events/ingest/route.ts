import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";
import { getAdapter } from "@/lib/adapters";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      tenant_id,
      source,
      event_type,
      payload,
    } = body as {
      tenant_id: string;
      source: string;
      event_type: string;
      payload: unknown;
    };

    if (!tenant_id || !source || !event_type || !payload) {
      return NextResponse.json(
        {
          error: "Missing required fields: tenant_id, source, event_type, payload",
        },
        { status: 400 }
      );
    }

    // Verify API key
    const apiKey = request.headers.get("x-api-key");
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing x-api-key header" },
        { status: 401 }
      );
    }

    // Try to normalize using the adapter if available
    let normalized = undefined;
    try {
      const adapter = getAdapter(source);
      const event = adapter.parseEvent(event_type, payload);
      normalized = event.normalized;
    } catch {
      // If no adapter exists for this source, store raw without normalization
    }

    const eventId = await convex.mutation(api.events.store, {
      tenant_id,
      source,
      event_type,
      timestamp: Date.now(),
      raw_payload: payload,
      normalized,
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
