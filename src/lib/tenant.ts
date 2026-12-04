import { auth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";

export interface TenantSession {
  /** Active Clerk organization id, or the Clerk user id when none is active. */
  tenantId: string;
  /** Convex client that acts as the signed-in user; Convex scopes it to `tenantId`. */
  convex: ConvexHttpClient;
}

/**
 * The only place the Next.js server decides which tenant a request belongs to.
 *
 * The tenant comes from the Clerk session, never from request input. Convex
 * applies the same rule to the user's token (`requireTenantId` in
 * `convex/tenant.ts`); a disagreement means the Clerk JWT template `convex`
 * is misconfigured, and this throws instead of serving the wrong tenant.
 *
 * Returns `null` when there is no signed-in user.
 */
export async function getTenantSession(): Promise<TenantSession | null> {
  const { userId, orgId, getToken } = await auth();
  if (!userId) return null;

  const token = await getToken({ template: "convex" });
  if (!token) {
    throw new Error('Clerk did not issue a token for the "convex" JWT template');
  }

  const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
  convex.setAuth(token);

  const tenantId = orgId ?? userId;
  const convexTenantId = await convex.query(api.tenant.current, {});
  if (convexTenantId !== tenantId) {
    throw new Error(
      "Convex and Clerk disagree on the tenant; check the org_id claim of the Clerk JWT template"
    );
  }

  return { tenantId, convex };
}

/** Tenant id for the current request, or `null` when signed out. */
export async function getTenantId(): Promise<string | null> {
  return (await getTenantSession())?.tenantId ?? null;
}
