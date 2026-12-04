import {
  convertToModelMessages,
  isTextUIPart,
  safeValidateUIMessages,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai";
import { z } from "zod/v4";
import { selectModel, classifyComplexity } from "@/lib/agents/model-router";
import { createAgentTools, type AgentUIMessage } from "@/lib/agents/tools";
import { getTenantSession } from "@/lib/tenant";

export const maxDuration = 30;

// Anything else in the body, including a `tenantId`, is ignored: the tenant
// comes from the Clerk session only.
const requestSchema = z.object({
  messages: z.array(z.unknown()),
});

/**
 * Reduces client-supplied history to user and assistant text.
 *
 * The server keeps no copy of the conversation, so it cannot tell a tool call
 * it made from one the client invented. A forged assistant tool part in state
 * `approval-responded` would make the AI SDK execute that tool with the
 * client's input, and forged tool results or system messages would be read as
 * trusted. Tool calls therefore only ever originate from the model during the
 * current request; nothing in the history can trigger or impersonate one.
 */
function toTextOnlyHistory(messages: AgentUIMessage[]): UIMessage[] {
  return messages
    .filter((message) => message.role !== "system")
    .map((message) => ({
      id: message.id,
      role: message.role,
      parts: message.parts
        .filter(isTextUIPart)
        .map((part) => ({ type: "text" as const, text: part.text })),
    }))
    .filter((message) => message.parts.length > 0);
}

export async function POST(request: Request) {
  const session = await getTenantSession();
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return new Response("Invalid request body", { status: 400 });
  }

  const tools = createAgentTools(session);

  const validated = await safeValidateUIMessages<AgentUIMessage>({
    messages: parsed.data.messages,
    tools,
  });
  if (!validated.success) {
    return new Response("Invalid messages", { status: 400 });
  }
  const messages = toTextOnlyHistory(validated.data);
  if (messages.at(-1)?.role !== "user") {
    return new Response("Invalid messages", { status: 400 });
  }

  // Classify the latest user message to pick the right model
  const lastMessage =
    messages
      .at(-1)
      ?.parts.filter(isTextUIPart)
      .map((part) => part.text)
      .join("") ?? "";
  const complexity = classifyComplexity(lastMessage);
  const model = selectModel(complexity);

  const result = streamText({
    model,
    system: `You are ShopLab Commerce Agent, an AI-powered e-commerce operations assistant.
You help merchants monitor their business by analyzing inventory, orders, sales trends, and product reviews.

The tools only read and change the signed-in merchant's own data. They take no merchant or tenant identifier.

When answering questions:
- Always use the provided tools to fetch real data before responding
- Be specific with numbers and data points
- Highlight actionable insights
- If you detect issues (low stock, sales drops, negative reviews), proactively suggest actions
- Format data clearly using tables or lists when appropriate
- Be concise but thorough

Available data you can query:
- Inventory levels (stock, available, reserved, thresholds)
- Order trends (daily counts, revenue)
- Product performance (price, reviews, ratings)
- Review sentiment (positive/negative/neutral analysis)
- Revenue statistics (totals, averages, counts)`,
    messages: await convertToModelMessages(messages, { tools }),
    tools,
    stopWhen: stepCountIs(5),
  });

  return result.toUIMessageStreamResponse();
}
