import type { Auth } from "convex/server";
import { query } from "./_generated/server";

/**
 * The only place Convex decides which tenant a caller belongs to.
 *
 * The tenant is the caller's active Clerk organization, or the Clerk user id
 * when no organization is active. Both come from the verified Clerk JWT
 * (template `convex`, which must carry the claim `"org_id": "{{org.id}}"`),
 * never from function arguments. Keep the rule in sync with
 * `getTenantSession` in `src/lib/tenant.ts`.
 */
export async function requireTenantId(ctx: { auth: Auth }): Promise<string> {
  const identity = await ctx.auth.getUserIdentity();
  if (identity === null) {
    throw new Error("Unauthenticated");
  }
  const orgId = identity.org_id;
  return typeof orgId === "string" && orgId.length > 0
    ? orgId
    : identity.subject;
}

/** Throws unless the document exists and belongs to the caller's tenant. */
export function assertOwnedByTenant<T extends { tenant_id: string }>(
  doc: T | null,
  tenantId: string
): T {
  if (doc === null || doc.tenant_id !== tenantId) {
    throw new Error("Not found");
  }
  return doc;
}

/** The tenant Convex derives for the caller; the Next.js server cross-checks it. */
export const current = query({
  args: {},
  handler: async (ctx) => requireTenantId(ctx),
});
