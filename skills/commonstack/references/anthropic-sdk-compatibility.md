> For the complete documentation index, see [llms.txt](https://docs.commonstack.ai/llms.txt). Markdown versions of documentation pages are available by appending `.md` to page URLs; this page is available as [Markdown](https://docs.commonstack.ai/user-guide/anthropic-sdk-compatibility.md). Agents can also search and read this documentation through its [MCP server](https://docs.commonstack.ai/~gitbook/mcp).

# Anthropic SDK Compatibility

Commonstack provides a compatibility endpoint for the Anthropic API protocol. If you're already using the Anthropic SDK or tools that rely on it (like Claude Code), you can point them at Commonstack without changing your application code.

This page covers everything specific to the Anthropic protocol. All features documented here are also available through the OpenAI-compatible endpoint covered in the rest of the User Guide.

### Initial Setup

#### **Base URL**

```
https://api.commonstack.ai
```

The Anthropic SDK appends `/v1/messages` internally, so the full endpoint becomes `https://api.commonstack.ai/v1/messages`.

#### **Environment Variables**&#x20;

{% tabs %}
{% tab title="Claude Code, etc." %}

```shellscript
export ANTHROPIC_BASE_URL="https://api.commonstack.ai"
export ANTHROPIC_API_KEY="YOUR_API_KEY"
```

{% endtab %}

{% tab title="Python" %}

```python
import anthropic

client = anthropic.Anthropic(
    api_key="YOUR_API_KEY",
    base_url="https://api.commonstack.ai"
)

message = client.messages.create(
    model="anthropic/claude-sonnet-4-20250514",
    max_tokens=1024,
    messages=[
        {"role": "user", "content": "Hello!"}
    ]
)

print(message.content[0].text)
```

{% endtab %}

{% tab title="TypeScript" %}

```typescript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: "YOUR_API_KEY",
  baseURL: "https://api.commonstack.ai",
});

const message = await client.messages.create({
  model: "anthropic/claude-sonnet-4-20250514",
  max_tokens: 1024,
  messages: [
    { role: "user", content: "Hello!" },
  ],
});

console.log(message.content[0].text);
```

{% endtab %}
{% endtabs %}

#### Basic request and response

{% tabs %}
{% tab title="bash" %}

```bash
curl --request POST 'https://api.commonstack.ai/v1/messages' \
  --header 'x-api-key: YOUR_API_KEY' \
  --header "content-type: application/json" \
  --data '{
    "model": "anthropic/claude-opus-4-6",
    "max_tokens": 1024,
    "messages": [
      {"role": "user", "content": "Hello, Claude"}
    ]
  }'
```

{% endtab %}

{% tab title="JSON" %}

```json
{
  "id": "msg_01XFDUDYJgAACzvnptvVoYEL",
  "type": "message",
  "role": "assistant",
  "content": [
    {
      "type": "text",
      "text": "Hello!"
    }
  ],
  "model": "anthropic/claude-opus-4-6",
  "stop_reason": "end_turn",
  "stop_sequence": null,
  "usage": {
    "input_tokens": 12,
    "output_tokens": 6
  }
}
```

{% endtab %}
{% endtabs %}

#### Multiple conversational turns

The Messages API is stateless. You always send the full conversational history in each request. Earlier turns don't need to originate from actual API calls; you can use synthetic assistant messages.

```bash
curl --request POST 'https://api.commonstack.ai/v1/messages' \
  --header 'x-api-key: YOUR_API_KEY' \
  --header "content-type: application/json" \
  --data '{
    "model": "anthropic/claude-opus-4-6",
    "max_tokens": 1024,
    "messages": [
      {"role": "user", "content": "Hello, Claude"},
      {"role": "assistant", "content": "Hello!"},
      {"role": "user", "content": "Can you describe LLMs to me?"}
    ]
  }'
```

#### Prefilling assistant responses

You can pre-fill part of the assistant's response by adding an assistant message at the end of your messages list. This lets you shape the response format.

{% tabs %}
{% tab title="bash" %}

```bash
curl --request POST 'https://api.commonstack.ai/v1/messages' \
  --header 'x-api-key: YOUR_API_KEY' \
  --header "content-type: application/json" \
  --data '{
    "model": "anthropic/claude-opus-4-6",
    "max_tokens": 1,
    "messages": [
      {"role": "user", "content": "What is latin for Ant? (A) Apoidea, (B) Rhopalocera, (C) Formicidae"},
      {"role": "assistant", "content": "The answer is ("}
    ]
  }'
```

{% endtab %}

{% tab title="JSON" %}

```json
{
  "id": "msg_01Q8Faay6S7QPTvEUUQARt7h",
  "type": "message",
  "role": "assistant",
  "content": [
    {
      "type": "text",
      "text": "C"
    }
  ],
  "model": "anthropic/claude-opus-4-6",
  "stop_reason": "max_tokens",
  "stop_sequence": null,
  "usage": {
    "input_tokens": 42,
    "output_tokens": 1
  }
}
```

{% endtab %}
{% endtabs %}

### Streaming

To enable streaming, set `stream: true` in your request. Responses are delivered as server-sent events (SSE).

#### **Basic streaming request**

```bash
curl --request POST 'https://api.commonstack.ai/v1/messages' \
  --header 'x-api-key: YOUR_API_KEY' \
  --header "content-type: application/json" \
  --data '{
    "model": "anthropic/claude-opus-4-6",
    "messages": [{"role": "user", "content": "Hello"}],
    "max_tokens": 256,
    "stream": true
  }'
```

{% code expandable="true" %}

```
event: message_start
data: {"type": "message_start", "message": {"id": "msg_1nZdL29xx5MUA1yADyHTEsnR8uuvGzszyY", "type": "message", "role": "assistant", "content": [], "model": "anthropic/claude-opus-4-6", "stop_reason": null, "stop_sequence": null, "usage": {"input_tokens": 25, "output_tokens": 1}}}

event: content_block_start
data: {"type": "content_block_start", "index": 0, "content_block": {"type": "text", "text": ""}}

event: ping
data: {"type": "ping"}

event: content_block_delta
data: {"type": "content_block_delta", "index": 0, "delta": {"type": "text_delta", "text": "Hello"}}

event: content_block_delta
data: {"type": "content_block_delta", "index": 0, "delta": {"type": "text_delta", "text": "!"}}

event: content_block_stop
data: {"type": "content_block_stop", "index": 0}

event: message_delta
data: {"type": "message_delta", "delta": {"stop_reason": "end_turn", "stop_sequence": null}, "usage": {"output_tokens": 15}}

event: message_stop
data: {"type": "message_stop"}
```

{% endcode %}

#### **Event types**

Each stream uses the following event flow:

1. `message_start`: contains a Message object with empty `content`.
2. A series of content blocks, each with a `content_block_start`, one or more `content_block_delta` events, and a `content_block_stop` event. Each content block has an `index` that corresponds to its position in the final Message `content` array.
3. One or more `message_delta` events, indicating top-level changes to the final Message object.
4. A final `message_stop` event.

> The token counts shown in the `usage` field of the `message_delta` event are cumulative.

**Ping events:** Event streams may include any number of `ping` events.

**Error events:** During periods of high usage, you may receive an `overloaded_error`:

```
event: error
data: {"type": "error", "error": {"type": "overloaded_error", "message": "Overloaded"}}
```

#### **Content block delta types**

**Text delta:**

```
event: content_block_delta
data: {"type": "content_block_delta", "index": 0, "delta": {"type": "text_delta", "text": "ello frien"}}
```

**Input JSON delta** (for tool use):

```
event: content_block_delta
data: {"type": "content_block_delta", "index": 1, "delta": {"type": "input_json_delta", "partial_json": "{\"location\": \"San Fra"}}
```

**Thinking delta** (for extended thinking):

```
event: content_block_delta
data: {"type": "content_block_delta", "index": 0, "delta": {"type": "thinking_delta", "thinking": "I need to find the GCD of 1071 and 462..."}}
```

**Signature delta** (sent before `content_block_stop` for thinking blocks):

```
event: content_block_delta
data: {"type": "content_block_delta", "index": 0, "delta": {"type": "signature_delta", "signature": "EqQBCgIYAhIM1gbcDa9GJwZA2b3h..."}}
```

#### **Streaming with tool use**

{% code expandable="true" %}

```bash
curl --request POST 'https://api.commonstack.ai/v1/messages' \
  --header 'x-api-key: YOUR_API_KEY' \
  --header "content-type: application/json" \
  -d '{
    "model": "anthropic/claude-opus-4-6",
    "max_tokens": 1024,
    "tools": [
      {
        "name": "get_weather",
        "description": "Get the current weather in a given location",
        "input_schema": {
          "type": "object",
          "properties": {
            "location": {
              "type": "string",
              "description": "The city and state, e.g. San Francisco, CA"
            }
          },
          "required": ["location"]
        }
      }
    ],
    "tool_choice": {"type": "any"},
    "messages": [
      {
        "role": "user",
        "content": "What is the weather like in San Francisco?"
      }
    ],
    "stream": true
  }'
```

{% endcode %}

{% code expandable="true" %}

```
event: message_start
data: {"type": "message_start", "message": {"id": "msg_014p7gG3wDgGV9EUtLvnow3U", "type": "message", "role": "assistant", "model": "anthropic/claude-opus-4-6", "stop_sequence": null, "usage": {"input_tokens": 472, "output_tokens": 2}, "content": [], "stop_reason": null}}

event: content_block_start
data: {"type": "content_block_start", "index": 0, "content_block": {"type": "text", "text": ""}}

event: content_block_delta
data: {"type": "content_block_delta", "index": 0, "delta": {"type": "text_delta", "text": "Okay, let's check the weather for San Francisco, CA:"}}

event: content_block_stop
data: {"type": "content_block_stop", "index": 0}

event: content_block_start
data: {"type": "content_block_start", "index": 1, "content_block": {"type": "tool_use", "id": "toolu_01T1x1fJ34qAmk2tNTrN7Up6", "name": "get_weather", "input": {}}}

event: content_block_delta
data: {"type": "content_block_delta", "index": 1, "delta": {"type": "input_json_delta", "partial_json": "{\"location\": \"San Francisco, CA\"}"}}

event: content_block_stop
data: {"type": "content_block_stop", "index": 1}

event: message_delta
data: {"type": "message_delta", "delta": {"stop_reason": "tool_use", "stop_sequence": null}, "usage": {"output_tokens": 89}}

event: message_stop
data: {"type": "message_stop"}
```

{% endcode %}

#### **Streaming with extended thinking**

```bash
curl --request POST 'https://api.commonstack.ai/v1/messages' \
  --header 'x-api-key: YOUR_API_KEY' \
  --header "content-type: application/json" \
  --data '{
    "model": "anthropic/claude-opus-4-6",
    "max_tokens": 20000,
    "stream": true,
    "thinking": {
      "type": "enabled",
      "budget_tokens": 16000
    },
    "messages": [
      {
        "role": "user",
        "content": "What is the greatest common divisor of 1071 and 462?"
      }
    ]
  }'
```

{% code expandable="true" %}

```
event: message_start
data: {"type": "message_start", "message": {"id": "msg_01...", "type": "message", "role": "assistant", "content": [], "model": "anthropic/claude-opus-4-6", "stop_reason": null, "stop_sequence": null}}

event: content_block_start
data: {"type": "content_block_start", "index": 0, "content_block": {"type": "thinking", "thinking": ""}}

event: content_block_delta
data: {"type": "content_block_delta", "index": 0, "delta": {"type": "thinking_delta", "thinking": "I need to find the GCD of 1071 and 462 using the Euclidean algorithm.\n\n1071 = 2 x 462 + 147"}}

event: content_block_delta
data: {"type": "content_block_delta", "index": 0, "delta": {"type": "thinking_delta", "thinking": "\n462 = 3 x 147 + 21\n147 = 7 x 21 + 0\n\nSo GCD(1071, 462) = 21"}}

event: content_block_delta
data: {"type": "content_block_delta", "index": 0, "delta": {"type": "signature_delta", "signature": "EqQBCgIYAhIM1gbcDa9GJwZA2b3h..."}}

event: content_block_stop
data: {"type": "content_block_stop", "index": 0}

event: content_block_start
data: {"type": "content_block_start", "index": 1, "content_block": {"type": "text", "text": ""}}

event: content_block_delta
data: {"type": "content_block_delta", "index": 1, "delta": {"type": "text_delta", "text": "The greatest common divisor of 1071 and 462 is 21."}}

event: content_block_stop
data: {"type": "content_block_stop", "index": 1}

event: message_delta
data: {"type": "message_delta", "delta": {"stop_reason": "end_turn", "stop_sequence": null}}

event: message_stop
data: {"type": "message_stop"}
```

{% endcode %}

#### **Streaming with web search**

{% code expandable="true" %}

```bash
curl --request POST 'https://api.commonstack.ai/v1/messages' \
  --header 'x-api-key: YOUR_API_KEY' \
  --header "content-type: application/json" \
  --data '{
    "model": "anthropic/claude-opus-4-6",
    "max_tokens": 1024,
    "stream": true,
    "tools": [
      {
        "type": "web_search_20250305",
        "name": "web_search",
        "max_uses": 5
      }
    ],
    "messages": [
      {
        "role": "user",
        "content": "What is the weather like in New York City today?"
      }
    ]
  }'
```

{% endcode %}

{% code expandable="true" %}

```
event: message_start
data: {"type": "message_start", "message": {"id": "msg_01G...", "type": "message", "role": "assistant", "model": "anthropic/claude-opus-4-6", "content": [], "stop_reason": null, "stop_sequence": null, "usage": {"input_tokens": 2679, "output_tokens": 3}}}

event: content_block_start
data: {"type": "content_block_start", "index": 0, "content_block": {"type": "text", "text": ""}}

event: content_block_delta
data: {"type": "content_block_delta", "index": 0, "delta": {"type": "text_delta", "text": "I'll check the current weather in New York City for you."}}

event: content_block_stop
data: {"type": "content_block_stop", "index": 0}

event: content_block_start
data: {"type": "content_block_start", "index": 1, "content_block": {"type": "server_tool_use", "id": "srvtoolu_014hJH82Qum7Td6UV8gDXThB", "name": "web_search", "input": {}}}

event: content_block_delta
data: {"type": "content_block_delta", "index": 1, "delta": {"type": "input_json_delta", "partial_json": "{\"query\": \"weather NYC today\"}"}}

event: content_block_stop
data: {"type": "content_block_stop", "index": 1}

event: content_block_start
data: {"type": "content_block_start", "index": 2, "content_block": {"type": "web_search_tool_result", "tool_use_id": "srvtoolu_014hJH82Qum7Td6UV8gDXThB", "content": [...]}}

event: content_block_stop
data: {"type": "content_block_stop", "index": 2}

event: content_block_start
data: {"type": "content_block_start", "index": 3, "content_block": {"type": "text", "text": ""}}

event: content_block_delta
data: {"type": "content_block_delta", "index": 3, "delta": {"type": "text_delta", "text": "Here's the current weather information for New York City..."}}

event: content_block_stop
data: {"type": "content_block_stop", "index": 3}

event: message_delta
data: {"type": "message_delta", "delta": {"stop_reason": "end_turn", "stop_sequence": null}, "usage": {"output_tokens": 510, "server_tool_use": {"web_search_requests": 1}}}

event: message_stop
data: {"type": "message_stop"}
```

{% endcode %}

### Structured output (`output_config`)

Use the `output_config.format` parameter to constrain the model's response to a specific JSON schema.

{% code expandable="true" %}

```bash
curl --request POST 'https://api.commonstack.ai/v1/messages' \
  --header 'x-api-key: YOUR_API_KEY' \
  --header "content-type: application/json" \
  -d '{
    "model": "anthropic/claude-opus-4-6",
    "max_tokens": 1024,
    "messages": [
      {
        "role": "user",
        "content": "Extract the key information from this email: John Smith (john@example.com) is interested in our Enterprise plan and wants to schedule a demo for next Tuesday at 2pm."
      }
    ],
    "output_config": {
      "format": {
        "type": "json_schema",
        "schema": {
          "type": "object",
          "properties": {
            "name": {"type": "string"},
            "email": {"type": "string"},
            "plan_interest": {"type": "string"},
            "demo_requested": {"type": "boolean"}
          },
          "required": ["name", "email", "plan_interest", "demo_requested"],
          "additionalProperties": false
        }
      }
    }
  }'
```

{% endcode %}

The response will contain valid JSON in `response.content[0].text`:

```json
{
  "name": "John Smith",
  "email": "john@example.com",
  "plan_interest": "Enterprise",
  "demo_requested": true
}
```

You can also guarantee schema validation on tool names and inputs by setting `strict: true` on individual tool definitions.

### Extended thinking (`thinking`)

Use the `thinking` parameter to enable extended thinking. Set `type` to `"enabled"` and specify a `budget_tokens` value for the maximum number of thinking tokens.

```bash
curl --request POST 'https://api.commonstack.ai/v1/messages' \
  --header 'x-api-key: YOUR_API_KEY' \
  --header "content-type: application/json" \
  --data '{
    "model": "anthropic/claude-sonnet-4-5",
    "max_tokens": 16000,
    "thinking": {
      "type": "enabled",
      "budget_tokens": 10000
    },
    "messages": [
      {
        "role": "user",
        "content": "Are there an infinite number of prime numbers such that n mod 4 == 3?"
      }
    ]
  }'
```

The response includes `thinking` content blocks followed by `text` content blocks:

```json
{
  "content": [
    {
      "type": "thinking",
      "thinking": "Let me analyze this step by step...",
      "signature": "WaUjzkypQ2mUEVM36O2TxuC06KN8xyfbJwyem2dw3URve..."
    },
    {
      "type": "text",
      "text": "Yes. By Dirichlet's theorem on primes in arithmetic progressions..."
    }
  ]
}
```

Notes:

* The `budget_tokens` value must be less than `max_tokens`.
* Thinking tokens count toward your output token usage and are billed at the same rate.
* The `signature` field is used to verify integrity and should be preserved if you're passing conversation history back to the API.

### Vision (image inputs)

Supported image formats: `image/jpeg`, `image/png`, `image/gif`, `image/webp`. You can pass images by base64 or by URL.

**Base64 source:**

```bash
curl --request POST 'https://api.commonstack.ai/v1/messages' \
  --header 'x-api-key: YOUR_API_KEY' \
  --header "content-type: application/json" \
  --data '{
    "model": "anthropic/claude-opus-4-6",
    "max_tokens": 1024,
    "messages": [
      {"role": "user", "content": [
        {"type": "image", "source": {
          "type": "base64",
          "media_type": "image/jpeg",
          "data": "<BASE64_IMAGE_DATA>"
        }},
        {"type": "text", "text": "What is in the above image?"}
      ]}
    ]
  }'
```

**URL source:**

```bash
curl --request POST 'https://api.commonstack.ai/v1/messages' \
  --header 'x-api-key: YOUR_API_KEY' \
  --header "content-type: application/json" \
  --data '{
    "model": "anthropic/claude-opus-4-6",
    "max_tokens": 1024,
    "messages": [
      {"role": "user", "content": [
        {"type": "image", "source": {
          "type": "url",
          "url": "https://example.com/image.jpg"
        }},
        {"type": "text", "text": "What is in the above image?"}
      ]}
    ]
  }'
```

### anthropic-beta header

Commonstack passes through the `anthropic-beta` header to the upstream Anthropic provider for beta features like the 1M token context window.

**Supported beta features**

| Feature                 | Header value            | Description                                                                                      |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------ |
| 1M token context window | `context-1m-2025-08-07` | Process larger documents, maintain longer conversations, and work with more extensive codebases. |

Claude Opus 4.6, Sonnet 4.6, Sonnet 4.5, and Sonnet 4 support this feature.

```bash
curl --request POST 'https://api.commonstack.ai/v1/messages' \
  --header 'x-api-key: YOUR_API_KEY' \
  --header "anthropic-beta: context-1m-2025-08-07" \
  --header "content-type: application/json" \
  --data '{
    "model": "anthropic/claude-sonnet-4-5",
    "max_tokens": 16000,
    "stream": true,
    "thinking": {
      "type": "enabled",
      "budget_tokens": 10000
    },
    "messages": [
      {
        "role": "user",
        "content": "What is the greatest common divisor of 1071 and 462?"
      }
    ]
  }'
```

Commonstack does not modify or validate the header value. Check [Anthropic's documentation](https://docs.anthropic.com) for the latest available beta features.

***

{% hint style="info" %}

#### Notes

* Use the same Commonstack API key. No separate Anthropic key needed.
* Model IDs use the `provider/model-name` format (e.g., `anthropic/claude-sonnet-4-20250514`), not the native Anthropic model names.
* All usage is billed through your Commonstack account at Commonstack rates.
  {% endhint %}


---

# Agent Instructions
This documentation is published with GitBook. GitBook is the documentation platform designed so that both humans and AI agents can read, navigate, and reason over technical content effectively. Learn more at gitbook.com.

## Querying This Documentation
If you need additional information that is not directly available in this page, you can query the documentation by asking a question.

Perform an HTTP GET request on the following URL with the `ask` and `goal` query parameters:

```
GET https://docs.commonstack.ai/user-guide/anthropic-sdk-compatibility.md?ask=<question>&goal=<user_goal>
```

`ask` is the immediate question: it should be specific, self-contained, and written in natural language.
`goal` is what the user is ultimately trying to achieve, the reason they need the answer. Sharing it helps GitBook give you a better, more relevant answer. A goal is most helpful when it describes the outcome the user wants rather than restating the question. For example, with `ask=how do I create an API token`, a goal like `automate deployments from our CI pipeline` lets GitBook tailor the answer to that use case.

The response will contain a direct answer to the question and relevant excerpts and sources from the documentation.

Use this mechanism when the answer is not explicitly present in the current page, you need clarification or additional context, or you want to retrieve related documentation sections.
