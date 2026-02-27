"use client";

import { SignIn } from "@clerk/nextjs";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-md space-y-6 p-8">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
              S
            </div>
            <h1 className="text-2xl font-bold">ShopLab</h1>
          </div>
          <p className="text-muted-foreground">
            Sign in to your commerce operations dashboard
          </p>
        </div>
        <SignIn
          appearance={{
            elements: {
              rootBox: "w-full",
              card: "shadow-none w-full",
            },
          }}
          routing="hash"
          signUpUrl="/signup"
        />
      </div>
    </div>
  );
}
