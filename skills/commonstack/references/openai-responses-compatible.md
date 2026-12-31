> For the complete documentation index, see [llms.txt](https://docs.commonstack.ai/llms.txt). Markdown versions of documentation pages are available by appending `.md` to page URLs; this page is available as [Markdown](https://docs.commonstack.ai/user-guide/openai-responses-compatible.md). Agents can also search and read this documentation through its [MCP server](https://docs.commonstack.ai/~gitbook/mcp).

# OpenAI Responses Compatible

### Endpoint information

* Base URL: `https://api.commonstack.ai`
* Full URL: `https://api.commonstack.ai/v1/responses`

### Overview

Commonstack now supports the **OpenAI Responses API** through the following public endpoint:

* `POST /v1/responses`

This endpoint can be used for:

* text generation
* code generation
* vision / image understanding
* structured JSON output
* function calling
* SSE streaming
* multi-turn flows based on `previous_response_id`

### Authentication

Use your platform **Access Key** as a Bearer token:

```http
Authorization: Bearer <accessKey>
```

> Note: service keys (`sk-...`) cannot be used with the Responses API.

### Model selection

Pass a model ID that is available to your account.

In all examples below:

* `YOUR_MODEL_ID`

should be replaced with an actual model ID available in your current environment.

### Quick start

#### OpenAI SDK

```ts
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.IAAS_ACCESS_KEY,
  baseURL: "https://api.commonstack.ai/v1",
});

const response = await client.responses.create({
  model: "YOUR_MODEL_ID",
  input: "Introduce the Responses API in three sentences.",
});

console.log(response.output_text);
```

#### Minimal curl example

```bash
curl "https://api.commonstack.ai/v1/responses" \
  -H "Authorization: Bearer $ACCESS_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL_ID",
    "input": "Introduce the Responses API in one sentence."
  }'
```

### Common usage patterns

#### 1. Text generation with `instructions`

`instructions` can be used to add system / developer style guidance.

```bash
curl "https://api.commonstack.ai/v1/responses" \
  -H "Authorization: Bearer $ACCESS_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL_ID",
    "instructions": "You are a concise technical documentation writer. Reply in English.",
    "input": "What is SSE?",
    "text": {
      "verbosity": "low"
    },
    "max_output_tokens": 300
  }'
```

#### 2. Code generation or code analysis

The current official recommendation is: for most API-based coding tasks, start with `gpt-5.4`; for more complex problems, increase `reasoning.effort` when needed.

```bash
curl "https://api.commonstack.ai/v1/responses" \
  -H "Authorization: Bearer $ACCESS_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL_ID",
    "input": "Review this Go code for nil pointer risks and suggest fixes: ...",
    "reasoning": {
      "effort": "high"
    }
  }'
```

Supported `reasoning.effort` values include:

* `none`
* `minimal`
* `low`
* `medium`
* `high`
* `xhigh`

#### 3. Structured JSON output

If you need stable machine-readable output, prefer `text.format.type = "json_schema"` over the older `json_object` approach.

```bash
curl "https://api.commonstack.ai/v1/responses" \
  -H "Authorization: Bearer $ACCESS_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL_ID",
    "input": "Extract tasks from this requirement: user login, SMS verification, login audit logging.",
    "text": {
      "format": {
        "type": "json_schema",
        "name": "task_extract",
        "strict": true,
        "schema": {
          "type": "object",
          "properties": {
            "tasks": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "name": { "type": "string" },
                  "priority": {
                    "type": "string",
                    "enum": ["low", "medium", "high"]
                  }
                },
                "required": ["name", "priority"],
                "additionalProperties": false
              }
            }
          },
          "required": ["tasks"],
          "additionalProperties": false
        }
      }
    }
  }'
```

#### 4. Vision / image understanding

You can send an image URL, a Base64 data URL, or an existing `file_id`.

**Image URL**

```bash
curl "https://api.commonstack.ai/v1/responses" \
  -H "Authorization: Bearer $ACCESS_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL_ID",
    "input": [
      {
        "role": "user",
        "content": [
          { "type": "input_text", "text": "What is in this image?" },
          {
            "type": "input_image",
            "image_url": "https://api.nga.gov/iiif/a2e6da57-3cd1-4235-b20e-95dcaefed6c8/full/!800,800/0/default.jpg",
            "detail": "original"
          }
        ]
      }
    ]
  }'
```

**Base64 data URL**

```json
{
  "model": "YOUR_MODEL_ID",
  "input": [
    {
      "role": "user",
      "content": [
        { "type": "input_text", "text": "Describe this image." },
        {
          "type": "input_image",
          "image_url": "data:image/jpeg;base64,<BASE64_IMAGE>",
          "detail": "high"
        }
      ]
    }
  ]
}
```

**Existing `file_id`**

If you already have a valid file ID, you can also send:

```json
{
  "model": "YOUR_MODEL_ID",
  "input": [
    {
      "role": "user",
      "content": [
        { "type": "input_text", "text": "Describe this image." },
        {
          "type": "input_image",
          "file_id": "file_xxx",
          "detail": "high"
        }
      ]
    }
  ]
}
```

Recommended `detail` values:

* `low`: faster and cheaper, suitable for coarse-grained recognition
* `high`: standard high-quality image understanding
* `original`: best for large images, dense images, screenshots, charts, and tasks that depend on spatial layout; the official guidance recommends this for `gpt-5.4` and newer models in these scenarios
* `auto`: let the model decide automatically

#### 5. SSE streaming

Set `stream` to `true`:

```bash
curl -N "https://api.commonstack.ai/v1/responses" \
  -H "Authorization: Bearer $ACCESS_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL_ID",
    "input": "Explain quicksort step by step.",
    "stream": true
  }'
```

Common event types include:

* `response.created`
* `response.in_progress`
* `response.output_item.added`
* `response.content_part.added`
* `response.reasoning_summary_part.added`
* `response.reasoning_summary_text.delta`
* `response.reasoning_summary_text.done`
* `response.reasoning_summary_part.done`
* `response.output_text.delta`
* `response.completed`

In a reasoning-enabled streaming request, a common full event sequence also includes:

* `response.created`
* `response.in_progress`
* `response.output_item.added`
* `response.content_part.added`
* `response.reasoning_summary_part.added`
* `response.reasoning_summary_text.delta`
* `response.reasoning_summary_text.done`
* `response.reasoning_summary_part.done`
* `response.output_text.delta`
* `response.output_text.done`
* `response.content_part.done`
* `response.output_item.done`
* `response.completed`

#### 6. Reasoning-related parameters

| Field                                      | Purpose                                                                   | Practical impact                                                                                                                                                                                                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `reasoning.effort`                         | Controls how much internal reasoning the model performs before answering. | Lower values usually mean lower latency and fewer tokens; higher values usually mean more complete reasoning, but also higher latency and cost. Supported values are model-dependent and may include `none`, `minimal`, `low`, `medium`, `high`, and `xhigh`.  |
| `reasoning.summary`                        | Explicitly requests a reasoning summary in the `reasoning` output item.   | When enabled, the response may include a `summary`. Different models support different levels of detail. `auto` requests the most detailed summarizer available on the current model; for many current reasoning models, this behaves similarly to `detailed`. |
| `include: ["reasoning.encrypted_content"]` | Requests encrypted reasoning content inside the reasoning output item.    | In stateless scenarios, especially with `store: false`, this allows encrypted reasoning content to be carried into the next turn. The returned reasoning item will include `encrypted_content`.                                                                |
| `max_output_tokens`                        | Limits the total number of generated tokens.                              | This limit applies to both reasoning tokens and visible output tokens. If set too low, the request may return `incomplete` before visible output is produced.                                                                                                  |
| `store`                                    | Controls whether the response is persisted on the server side.            | If you set `store: false` and still want to preserve reasoning state across turns, you should usually add `include: ["reasoning.encrypted_content"]`.                                                                                                          |

Example:

```json
{
  "model": "YOUR_MODEL_ID",
  "stream": true,
  "reasoning": {
    "effort": "high",
    "summary": "detailed"
  },
  "include": ["reasoning.encrypted_content"],
  "input": "First analyze step by step, then provide the final answer."
}
```

This configuration means:

* `reasoning.summary = "detailed"`: request a more detailed reasoning summary
* `include = ["reasoning.encrypted_content"]`: request encrypted reasoning content
* `reasoning.effort = "high"`: usually increases reasoning depth, latency, and reasoning token usage

#### 7. Multi-turn flows with `previous_response_id`

You can use the previous response ID as context for the next request.

```bash
curl "https://api.commonstack.ai/v1/responses" \
  -H "Authorization: Bearer $ACCESS_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL_ID",
    "input": "Tell me a short joke.",
    "store": true
  }'
```

After you get the returned `response.id`, continue with:

```bash
curl "https://api.commonstack.ai/v1/responses" \
  -H "Authorization: Bearer $ACCESS_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL_ID",
    "previous_response_id": "resp_xxx",
    "input": [
      {
        "role": "user",
        "content": "Explain why this joke is funny."
      }
    ]
  }'
```

Notes:

* `previous_response_id` cannot be used together with `conversation`
* if you send new `instructions`, earlier instructions are not carried forward automatically
* if you plan to reuse the response ID later, explicitly set `store: true`

#### 8. Function calling

**Step 1: let the model decide whether to call a function**

```bash
curl "https://api.commonstack.ai/v1/responses" \
  -H "Authorization: Bearer $ACCESS_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL_ID",
    "input": "Get the current weather in Beijing.",
    "tools": [
      {
        "type": "function",
        "name": "get_current_weather",
        "description": "Get the current weather for a city",
        "parameters": {
          "type": "object",
          "properties": {
            "location": { "type": "string" },
            "unit": {
              "type": "string",
              "enum": ["celsius", "fahrenheit"]
            }
          },
          "required": ["location", "unit"],
          "additionalProperties": false
        },
        "strict": true
      }
    ],
    "tool_choice": "auto"
  }'
```

If the model chooses to call a function, the `output` array will contain something like:

```json
{
  "type": "function_call",
  "call_id": "call_xxx",
  "name": "get_current_weather",
  "arguments": "{\"location\":\"Beijing\",\"unit\":\"celsius\"}",
  "status": "completed"
}
```

**Step 2: send the function result back to the model**

```bash
curl "https://api.commonstack.ai/v1/responses" \
  -H "Authorization: Bearer $ACCESS_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL_ID",
    "previous_response_id": "resp_xxx",
    "input": [
      {
        "type": "function_call_output",
        "call_id": "call_xxx",
        "output": "{\"temperature\":18,\"condition\":\"Sunny\"}"
      }
    ]
  }'
```

### Practical notes

#### Why is `output_text` sometimes missing from raw HTTP responses?

`output_text` is an SDK convenience property. When calling raw HTTP directly, parse `output -> message -> content -> output_text` instead.

#### How should I choose between `json_schema` and `json_object`?

Prefer `json_schema`. The current official docs also recommend JSON Schema-based Structured Outputs over the older `json_object` mode.

#### When should I use `detail = "original"` for images?

Use it when the image is large, information-dense, or the task depends on fine-grained details and spatial layout, such as screenshots, charts, diagrams, or dashboards.

#### Why might I not see COT / reasoning content?

Some Commonstack channels do **not** return COT-related content, even if you send reasoning-related parameters.

### Official references

* [OpenAI Text generation](https://developers.openai.com/api/docs/guides/text)
* [OpenAI Reasoning models](https://developers.openai.com/api/docs/guides/reasoning)
* [OpenAI Code generation](https://developers.openai.com/api/docs/guides/code-generation)
* [OpenAI Images and vision](https://developers.openai.com/api/docs/guides/images-vision)
* [OpenAI Responses create reference](https://developers.openai.com/api/reference/resources/responses/methods/create)
* [OpenAI Conversation state](https://developers.openai.com/api/docs/guides/conversation-state)
* [OpenAI Streaming responses](https://developers.openai.com/api/docs/guides/streaming-responses)


---

# Agent Instructions
This documentation is published with GitBook. GitBook is the documentation platform designed so that both humans and AI agents can read, navigate, and reason over technical content effectively. Learn more at gitbook.com.

## Querying This Documentation
If you need additional information that is not directly available in this page, you can query the documentation by asking a question.

Perform an HTTP GET request on the following URL with the `ask` and `goal` query parameters:

```
GET https://docs.commonstack.ai/user-guide/openai-responses-compatible.md?ask=<question>&goal=<user_goal>
```

`ask` is the immediate question: it should be specific, self-contained, and written in natural language.
`goal` is what the user is ultimately trying to achieve, the reason they need the answer. Sharing it helps GitBook give you a better, more relevant answer. A goal is most helpful when it describes the outcome the user wants rather than restating the question. For example, with `ask=how do I create an API token`, a goal like `automate deployments from our CI pipeline` lets GitBook tailor the answer to that use case.

The response will contain a direct answer to the question and relevant excerpts and sources from the documentation.

Use this mechanism when the answer is not explicitly present in the current page, you need clarification or additional context, or you want to retrieve related documentation sections.
