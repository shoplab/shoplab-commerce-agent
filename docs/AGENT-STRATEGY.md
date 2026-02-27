# Agent Strategy & Model Selection

## Overview

ShopLab Commerce Agent needs to handle diverse AI tasks with varying complexity and volume. This document evaluates different AI models and frameworks, analyzes costs, and provides recommendations for optimal model routing.

## AI Tasks & Complexity Levels

### Low Complexity (Simple Pattern Matching, Classification)
- Sentiment classification on reviews (positive/negative/neutral)
- SKU extraction from text
- Simple threshold checks (is inventory < X?)
- Basic data formatting and summarization

**Volume**: High (thousands per day)
**Latency Requirement**: < 1s
**Model Recommendation**: Cheapest reliable model

### Medium Complexity (Analysis, Insights)
- Sales trend analysis over time periods
- Inventory velocity calculations
- Anomaly detection in order patterns
- Natural language query understanding
- Alert message generation

**Volume**: Medium (hundreds per day)
**Latency Requirement**: 1-3s
**Model Recommendation**: Balanced cost/quality

### High Complexity (Reasoning, Planning, Forecasting)
- Demand forecasting with seasonality
- Multi-factor anomaly investigation
- Complex business advice (e.g., "Should we restock SKU X given trends Y and Z?")
- Root cause analysis
- Strategic recommendations

**Volume**: Low (dozens per day)
**Latency Requirement**: 3-10s acceptable
**Model Recommendation**: Best reasoning model, cost less important

## Model Comparison

### OpenAI GPT-4.1-mini
- **Pricing**: $0.40/1M input tokens, $1.60/1M output tokens
- **Strengths**: Fast, reliable, good for routine analysis
- **Weaknesses**: Not the strongest reasoning model
- **Best For**: Medium complexity tasks, natural language understanding, query routing
- **Estimated Monthly Cost** (100k requests): ~$50-80

### Claude Haiku 3.5
- **Pricing**: $0.80/1M input tokens, $4.00/1M output tokens
- **Strengths**: Excellent reasoning, nuanced analysis, great for complex questions
- **Weaknesses**: 2x more expensive than GPT-4.1-mini for input
- **Best For**: High complexity reasoning, forecasting, strategic advice
- **Estimated Monthly Cost** (10k requests): ~$20-40

### Mistral Small
- **Pricing**: $0.10/1M input tokens, $0.30/1M output tokens
- **Strengths**: Extremely cheap, surprisingly capable for simple tasks
- **Weaknesses**: Limited reasoning, less reliable on edge cases
- **Best For**: High-volume simple tasks (sentiment, classification, formatting)
- **Estimated Monthly Cost** (500k requests): ~$100-150

### Llama 3.3 70B (Self-Hosted)
- **Pricing**: Infrastructure cost only (~$200-500/month for GPU instance)
- **Strengths**: Zero marginal cost per request, full control, privacy
- **Weaknesses**: Upfront infrastructure cost, maintenance overhead, slightly lower quality than GPT-4
- **Best For**: High-volume production at scale (>10M requests/month)
- **Break-Even Point**: ~1-2M requests/month vs. paid APIs

### Cost Projection Scenarios

**Scenario 1: Early Stage (1,000 customers, light usage)**
- 50k simple tasks/month (sentiment, classification) → Mistral Small: $10
- 20k medium tasks/month (analysis, queries) → GPT-4.1-mini: $16
- 2k complex tasks/month (forecasting, advice) → Claude Haiku: $8
- **Total**: ~$34/month

**Scenario 2: Growth Stage (10,000 customers, moderate usage)**
- 500k simple tasks/month → Mistral Small: $100
- 200k medium tasks/month → GPT-4.1-mini: $160
- 20k complex tasks/month → Claude Haiku: $80
- **Total**: ~$340/month

**Scenario 3: Scale (100,000 customers, heavy usage)**
- 5M simple tasks/month → Llama 3.3 70B self-hosted: $300 (infra)
- 2M medium tasks/month → GPT-4.1-mini: $1,600
- 200k complex tasks/month → Claude Haiku: $800
- **Total**: ~$2,700/month

At this scale, self-hosting Llama for simple tasks saves ~$400/month vs. Mistral Small.

## Framework Comparison

### Vercel AI SDK
- **Pros**: 
  - Unified interface for multiple providers (OpenAI, Anthropic, Mistral, etc.)
  - Streaming responses built-in
  - Excellent Next.js integration
  - Tool/function calling support
  - Active development, great DX
- **Cons**:
  - Slightly less flexible than raw APIs
  - Abstraction layer adds minor overhead
- **Verdict**: ✅ **Recommended** — best fit for our Next.js + multi-model strategy

### LangGraph
- **Pros**:
  - Powerful for complex multi-step agents
  - Graph-based agent orchestration
  - State persistence
  - Great for workflows with branching logic
- **Cons**:
  - Overkill for most of our use cases
  - Steeper learning curve
  - Adds dependency weight
- **Verdict**: ⚠️ Consider for future if we need complex multi-step workflows

### Custom (Direct API Calls)
- **Pros**:
  - Maximum flexibility
  - No framework overhead
  - Full control over prompts and parsing
- **Cons**:
  - More boilerplate code
  - Have to implement streaming, retries, etc.
  - Harder to swap models
- **Verdict**: ❌ Not recommended — reinventing the wheel

## Recommended Strategy

### Phase 1-2: Start Simple with Vercel AI SDK
- Use **GPT-4.1-mini** as default model for all tasks
- Implement agent framework with Vercel AI SDK
- Measure actual usage patterns and costs
- Build tooling for model routing

### Phase 3: Optimize with Multi-Model Routing
- Route simple tasks (sentiment, classification) to **Mistral Small**
- Keep medium tasks on **GPT-4.1-mini**
- Route complex reasoning to **Claude Haiku 3.5**
- Implement automatic fallback if a model fails

### Phase 4: Scale Optimization
- If simple task volume > 1M/month, evaluate self-hosted Llama 3.3 70B
- Continue using paid APIs for medium/complex tasks (better ROI)
- Monitor cost per tenant, consider tiered pricing

## Model Routing Implementation

```typescript
// Pseudo-code example
function selectModel(taskComplexity: 'simple' | 'medium' | 'complex') {
  switch (taskComplexity) {
    case 'simple':
      return 'mistral-small';  // Sentiment, classification
    case 'medium':
      return 'gpt-4.1-mini';   // Analysis, queries
    case 'complex':
      return 'claude-haiku-3.5'; // Forecasting, advice
  }
}

// Usage in agent
const model = selectModel(taskComplexity);
const response = await generateText({
  model: model,
  prompt: prompt,
  tools: tools
});
```

## Cost Control Measures

1. **Prompt Optimization**: Keep prompts concise, avoid unnecessary context
2. **Caching**: Cache common queries and analysis results (e.g., daily trends)
3. **Rate Limiting**: Prevent abuse with per-tenant request limits
4. **Batch Processing**: Group similar tasks together when possible
5. **Monitoring**: Track cost per tenant, alert on anomalies
6. **Tiered Pricing**: Charge customers based on usage (pass through AI costs + margin)

## Quality Assurance

- **Evals**: Build test suite with expected outputs for key tasks
- **Human Review**: Sample 1% of responses for quality checks
- **A/B Testing**: Compare models on same tasks, measure accuracy vs. cost
- **Fallback Strategy**: If cheap model fails, retry with stronger model

## Future Considerations

### Fine-Tuning
- If we have enough labeled data, fine-tune smaller models for specific tasks (e.g., Brink-specific entity extraction)
- Could reduce costs 10-100x for high-volume tasks
- Requires investment in labeling and training infrastructure

### Embeddings & RAG
- Use embeddings (OpenAI $0.02/1M tokens) for semantic search over products/reviews
- Reduces need for complex reasoning in many queries
- Example: "Find products similar to X" → embedding search, not LLM generation

### Function Calling Optimization
- Structured outputs reduce parsing errors
- Use native function calling when available (OpenAI, Anthropic)
- Reduces retry costs

## Conclusion

**Recommended Path**:
1. **Start**: Vercel AI SDK + GPT-4.1-mini for everything
2. **Optimize**: Add Mistral Small for simple tasks, Claude Haiku for complex
3. **Scale**: Self-host Llama 3.3 70B if simple task volume justifies it

This strategy balances developer velocity (get to market fast), cost efficiency (optimize when needed), and quality (use best model for each task).

---

**Last Updated**: 2026-02-17
