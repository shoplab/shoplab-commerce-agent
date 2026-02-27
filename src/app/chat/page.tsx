"use client";

import { ChatInterface } from "@/components/chat/chat-interface";

// TODO: Replace with actual tenant ID from auth context
const TENANT_ID = "demo-tenant";

export default function ChatPage() {
  return (
    <div className="h-full flex flex-col">
      <div className="border-b px-6 py-3">
        <h1 className="text-lg font-semibold">AI Chat</h1>
        <p className="text-sm text-muted-foreground">
          Ask questions about your e-commerce data
        </p>
      </div>
      <div className="flex-1 overflow-hidden">
        <ChatInterface tenantId={TENANT_ID} />
      </div>
    </div>
  );
}
