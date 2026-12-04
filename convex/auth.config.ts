import type { AuthConfig } from "convex/server";

// CLERK_JWT_ISSUER_DOMAIN is the Clerk Frontend API URL, set on the Convex
// deployment (`npx convex env set CLERK_JWT_ISSUER_DOMAIN https://...`).
// `applicationID` matches the Clerk JWT template named `convex`.
export default {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN!,
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;
