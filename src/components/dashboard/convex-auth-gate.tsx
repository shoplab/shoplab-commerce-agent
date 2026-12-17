"use client";

import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { type ReactNode } from "react";
import { TableSkeleton } from "@/components/dashboard/loading-skeleton";

/**
 * Renders dashboard content only once Convex has accepted the user's Clerk
 * token. Every Convex query derives the tenant from that token and throws
 * without it, so queries must not run earlier.
 */
export function ConvexAuthGate({ children }: { children: ReactNode }) {
  return (
    <>
      <AuthLoading>
        <TableSkeleton />
      </AuthLoading>
      <Unauthenticated>
        <p className="text-sm text-muted-foreground">
          Could not sign in to the data backend. Sign out and back in, or
          contact support if this keeps happening.
        </p>
      </Unauthenticated>
      <Authenticated>{children}</Authenticated>
    </>
  );
}
