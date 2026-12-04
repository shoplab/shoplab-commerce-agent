import {
  convertToModelMessages,
  isTextUIPart,
  safeValidateUIMessages,
  stepCountIs,
  streamText,
} from "ai";
import { z } from "zod/v4";
import { selectModel, classifyComplexity } from "@/lib/agents/model-router";
import { agentTools } from "@/lib/agents/tools";

export const maxDuration = 30;

const requestSchema = z.object({
  tenantId: z.string().min(1),
  messages: z.array(z.unknown()),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);

  if (
    typeof body !== "object" ||
    body === null ||
    !("tenantId" in body) ||
    !body.tenantId
  ) {
    return new Response("Missing tenantId", { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return new Response("Invalid request body", { status: 400 });
  }
  const { tenantId } = parsed.data;

  const validated = await safeValidateUIMessages({
    messages: parsed.data.messages,
  });
  if (!validated.success) {
    return new Response("Invalid messages", { status: 400 });
  }
  const messages = validated.data;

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

Current tenant ID: ${tenantId}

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
    messages: await convertToModelMessages(messages, { tools: agentTools }),
    tools: agentTools,
    stopWhen: stepCountIs(5),
  });

  return result.toUIMessageStreamResponse();
}
