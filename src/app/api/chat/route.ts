import { streamText } from "ai";
import { selectModel, classifyComplexity } from "@/lib/agents/model-router";
import { agentTools } from "@/lib/agents/tools";

export const maxDuration = 30;

export async function POST(request: Request) {
  const { messages, tenantId } = await request.json();

  if (!tenantId) {
    return new Response("Missing tenantId", { status: 400 });
  }

  // Classify the latest user message to pick the right model
  const lastMessage = messages[messages.length - 1]?.content ?? "";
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
    messages,
    tools: agentTools,
    maxSteps: 5,
  });

  return result.toDataStreamResponse();
}
