> For the complete documentation index, see [llms.txt](https://docs.commonstack.ai/llms.txt). Markdown versions of documentation pages are available by appending `.md` to page URLs; this page is available as [Markdown](https://docs.commonstack.ai/overview/models-and-pricing.md). Agents can also search and read this documentation through its [MCP server](https://docs.commonstack.ai/~gitbook/mcp).

# Models & Pricing

Commonstack gives you access to models from OpenAI, Anthropic, Google, DeepSeek, xAI, MiniMax, Zhipu, and others through a single API. New models are added regularly.

Browse the full list with real-time pricing at the [Model Library](https://commonstack.ai/model-library).

### **Model IDs**

When making API calls, use the model ID in `provider/model-name` format. For example:

| Model Library name           | API model ID                         | Context |
| ---------------------------- | ------------------------------------ | ------- |
| Anthropic: Claude Sonnet 4.6 | `anthropic/claude-sonnet-4-20250514` | 1M      |
| Anthropic: Claude Opus 4.6   | `anthropic/claude-opus-4-6`          | 1M      |
| OpenAI: GPT-4.1              | `openai/gpt-4.1`                     | 1M      |
| MiniMax: MiniMax M2.5        | `minimax/minimax-m2.5`               | 205K    |
| Zhipu: GLM 5                 | `zhipu/glm-5`                        | 203K    |

> The exact model IDs (slugs) are returned by the `GET /v1/models` endpoint. Always use those values in your API requests.

### **Pricing**

Commonstack uses pay-as-you-go pricing. No monthly subscriptions, no minimum commitments. You pay only for the tokens you process.

Pricing is per 1M tokens with separate rates for input and output. Some models also support prompt caching at reduced rates. All usage across providers is consolidated into a single bill through your Commonstack account.

| Model             | Input / 1M | Output / 1M | Cache In / 1M | Cache Out / 1M |
| ----------------- | ---------- | ----------- | ------------- | -------------- |
| Claude Sonnet 4.6 | $3         | $15         | $3.75         | $0.30          |
| Claude Opus 4.6   | $5         | $25         | $6.25         | $0.50          |
| MiniMax M2.5      | $0.30      | $1.20       | —             | $0.03          |
| GLM 5             | $1         | $3.20       | —             | $0.20          |

For the complete and up-to-date list, see the [Model Library](https://commonstack.ai/model-library).

### **Payment methods**

Commonstack accepts credit cards and Alipay. Top up your account balance from your dashboard.

{% hint style="success" icon="tag" %}

### **New user bonus**

Get a 20% bonus on your first top-up, up to $500. For example, a $100 top-up gives you $120 in credits.
{% endhint %}

See [Payment & Billing](https://docs.commonstack.ai/platform/payment-and-billing.md) for full details.

### **Thinking / reasoning tokens**

For models that produce thinking tokens (like Claude with extended thinking or DeepSeek-R1), thinking tokens are billed at the same rate as output tokens.

### **Multimodal tokens**

* For vision (image-to-text) and image generation (text-to-image), the model provider converts images to tokens and returns the token count. You're billed based on whatever token count the provider reports, at that model's standard rates.&#x20;
* For image editing (image-to-image), see [Vision and Image Generation](https://docs.commonstack.ai/user-guide/vision-and-image-generation.md)for detailed pricing when using Nano Banana models.
* For video generation, a flat rate is charged for every one million tokens used. See [Video Generation](https://docs.commonstack.ai/user-guide/video-generation.md)for more information.

### **Fetching models programmatically**

```bash
curl https://api.commonstack.ai/v1/models \
  -H "Authorization: Bearer YOUR_API_KEY"
```

Returns an OpenAI-compatible response:

```json
{
  "data": [
    {
      "created": 1771947162,
      "id": "x-ai/grok-4-1-fast-non-reasoning",
      "object": "model",
      "owned_by": "xAI"
    },
    {
      "created": 1763447647,
      "id": "openai/gpt-oss-120b",
      "object": "model",
      "owned_by": "OpenAI"
    }
  ],
  "object": "list"
}
```


---

# Agent Instructions
This documentation is published with GitBook. GitBook is the documentation platform designed so that both humans and AI agents can read, navigate, and reason over technical content effectively. Learn more at gitbook.com.

## Querying This Documentation
If you need additional information that is not directly available in this page, you can query the documentation by asking a question.

Perform an HTTP GET request on the following URL with the `ask` and `goal` query parameters:

```
GET https://docs.commonstack.ai/overview/models-and-pricing.md?ask=<question>&goal=<user_goal>
```

`ask` is the immediate question: it should be specific, self-contained, and written in natural language.
`goal` is what the user is ultimately trying to achieve, the reason they need the answer. Sharing it helps GitBook give you a better, more relevant answer. A goal is most helpful when it describes the outcome the user wants rather than restating the question. For example, with `ask=how do I create an API token`, a goal like `automate deployments from our CI pipeline` lets GitBook tailor the answer to that use case.

The response will contain a direct answer to the question and relevant excerpts and sources from the documentation.

Use this mechanism when the answer is not explicitly present in the current page, you need clarification or additional context, or you want to retrieve related documentation sections.
