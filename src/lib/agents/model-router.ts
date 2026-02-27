import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";
import { mistral } from "@ai-sdk/mistral";

export type TaskComplexity = "simple" | "medium" | "complex";

export function selectModel(complexity: TaskComplexity) {
  switch (complexity) {
    case "simple":
      return mistral("mistral-small-latest");
    case "medium":
      return openai("gpt-4.1-mini");
    case "complex":
      return anthropic("claude-3-5-haiku-latest");
  }
}

export function classifyComplexity(task: string): TaskComplexity {
  const lower = task.toLowerCase();

  // Simple tasks: sentiment, classification, formatting
  const simplePatterns = [
    "sentiment",
    "classify",
    "categorize",
    "format",
    "extract sku",
    "is this",
    "yes or no",
  ];
  if (simplePatterns.some((p) => lower.includes(p))) return "simple";

  // Complex tasks: forecasting, root cause, strategic advice
  const complexPatterns = [
    "forecast",
    "predict",
    "why",
    "root cause",
    "strategy",
    "recommend",
    "should we",
    "what would happen",
    "analyze trends",
    "compare",
  ];
  if (complexPatterns.some((p) => lower.includes(p))) return "complex";

  // Default to medium
  return "medium";
}
