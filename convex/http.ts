import { httpRouter, type FunctionArgs } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

const http = httpRouter();

/**
 * Server-to-server event ingest. The Next.js webhook and ingest routes
 * authenticate the sending platform, then call this with the shared secret
 * `CONVEX_INGEST_SECRET` (set on both the Convex deployment and the web app).
 * Fails closed when the secret is not configured.
 */
http.route({
  path: "/ingest",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const secret = process.env.CONVEX_INGEST_SECRET;
    if (!secret) {
      return new Response("Ingest secret is not configured", { status: 503 });
    }
    const authorization = request.headers.get("authorization") ?? "";
    if (!constantTimeEqual(authorization, `Bearer ${secret}`)) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body: unknown = await request.json().catch(() => null);
    if (typeof body !== "object" || body === null) {
      return new Response("Invalid JSON body", { status: 400 });
    }

    // Convex validates the arguments against the validators of
    // `ingest.record` at run time and throws on any mismatch.
    const eventId = await ctx.runAction(
      internal.ingest.record,
      body as FunctionArgs<typeof internal.ingest.record>
    );
    return Response.json({ eventId });
  }),
});

export default http;
