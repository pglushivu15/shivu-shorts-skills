> For the complete documentation index, see [llms.txt](https://docs.commonstack.ai/llms.txt). Markdown versions of documentation pages are available by appending `.md` to page URLs; this page is available as [Markdown](https://docs.commonstack.ai/user-guide/vision-and-image-generation.md). Agents can also search and read this documentation through its [MCP server](https://docs.commonstack.ai/~gitbook/mcp).

# Vision and Image Generation

Commonstack supports converting between text and images in both directions, where the underlying model provides the capability.

* **Image-to-text (vision)**: Send images to models that support visual understanding and get text descriptions, analysis, or answers.
* **Text-to-image (image generation)**: Generate images from text prompts using models that support image generation.
* **Image-to-image**: Supported by Nano Banana models, and by the OpenAI-compatible `/v1/openai/images/edits` endpoint.

  <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>Billing for Vision and Image Generation</strong></p><p>There's no additional charge for image inputs or outputs beyond the standard token rate.</p><p>For vision, the provider converts the image to tokens and you're billed at the model's standard input rate. For generation, billing depends on the model.</p></div>

  <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>Billing for Nano Banana</strong></p><p>Rates differ per model — use the row for the model you call:</p></div>

| Model                                                 | Input (USD / 1M tokens) | Output (USD / 1M tokens) | Per image                    |
| ----------------------------------------------------- | ----------------------- | ------------------------ | ---------------------------- |
| `google/gemini-2.5-flash-image` (Nano Banana)         | $0.30                   | $2.50                    | $0.039                       |
| `google/gemini-3-pro-image-preview` (Nano Banana Pro) | $2.00                   | $120.00                  | $0.134 (1K / 2K), $0.24 (4K) |

* Image inputs are converted to tokens by the provider and billed at that model's input rate; the token count depends on the image.
* The per-image figure is the pre-authorization estimate for a single image — `n` images multiply it. The final charge is computed from the tokens the provider reports.

  <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>Billing for GPT Image models</strong></p></div>
* Generation is billed **per image**, priced by `quality` and `size`:

| `quality` | `1024x1024` | `1536x1024` |
| --------- | ----------- | ----------- |
| `low`     | $0.006      | $0.005      |
| `medium`  | $0.053      | $0.041      |
| `high`    | $0.211      | $0.165      |

* `n` images cost `n` × the per-image price.
* `size: "1024x1536"` is billed at the `1536x1024` rate.
* The per-image amount is the **pre-authorization** amount for the request, not the final charge. Final billing uses the tokens the provider reports: if it comes out higher you are charged the difference, if lower the difference is refunded, and if the provider returns no usage detail the request settles at the pre-authorization amount. Text output is not billed for the `gpt-image-2.5` models.

#### Image-to-text

Send images alongside text prompts to get the model to analyze, describe, or answer questions about visual content. Available for any model with native vision capabilities.

Images are passed to the upstream model provider, which converts them into tokens. You're billed based on the token count the provider returns, at that model's standard input rate.

**Sending images**

```python
from openai import OpenAI

client = OpenAI(
    api_key="YOUR_API_KEY",
    base_url="https://api.commonstack.ai/v1"
)

response = client.chat.completions.create(
    model="openai/gpt-4.1",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "What's in this image?"},
                {
                    "type": "image_url",
                    "image_url": {
                        "url": "https://example.com/image.jpg"
                    }
                }
            ]
        }
    ]
)

print(response.choices[0].message.content)
```

You can also pass base64-encoded images:

```python
"image_url": {
    "url": "data:image/jpeg;base64,/9j/4AAQ..."
}
```

#### Text-to-image

Commonstack Chat API supports image generation capabilities. You can create images from text prompts using supported image models, with options for size, aspect ratio, and output format.

**Generating images**

```bash
curl -X POST "https://api.commonstack.ai/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <api-key>" \
  -d '{
    "model": "google/gemini-2.5-flash-image",
    "messages": [
      {
        "role": "user",
        "content": "A serene mountain landscape at sunset with a lake in the foreground"
      }
    ],
    "size": "1K",
    "response_format": {
      "type": "base64"
    },
    "aspect_ratio": "1:1"
  }'
```

For GPT Image models, dimensions come from `size` in pixels rather than the named `1K`/`2K`/`4K` sizes, and `quality` / `n` select the output tier and the number of images:

```bash
curl -X POST "https://api.commonstack.ai/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <api-key>" \
  -d '{
    "model": "openai/gpt-image-2.5-flare",
    "messages": [
      {
        "role": "user",
        "content": "A serene mountain landscape at sunset with a lake in the foreground"
      }
    ],
    "size": "1024x1024",
    "quality": "medium",
    "n": 1
  }'
```

The response format is the same as the Nano Banana example below.

**Request Parameters**

<table><thead><tr><th width="158.20703125">Parameter</th><th width="121.62890625">Type</th><th>Description</th></tr></thead><tbody><tr><td><code>model</code></td><td>string</td><td><strong>Required.</strong> The image model ID (e.g. <code>google/gemini-2.5-flash-image</code>, <code>google/gemini-3-pro-image-preview</code>, <code>openai/gpt-image-2</code>, <code>openai/gpt-image-2.5-flare</code>, <code>openai/gpt-image-2.5-sunburst</code>).</td></tr><tr><td><code>messages</code></td><td>array</td><td><strong>Required.</strong> Message list; the image prompt is the <code>content</code> of a <code>user</code> message.</td></tr><tr><td><code>size</code></td><td>string</td><td>Image dimensions. <strong>Model-dependent.</strong> Nano Banana models use the named sizes <code>1K</code>, <code>2K</code>, <code>4K</code>. GPT Image models use pixel dimensions: <code>1024x1024</code>, <code>1536x1024</code>, or <code>1024x1536</code>. An unsupported value is rejected with <code>400</code>. A request that omits <code>size</code> is priced at <code>1024x1024</code> — pass it explicitly to control the output.</td></tr><tr><td><code>quality</code></td><td>string</td><td>GPT Image models only. Output tier: <code>low</code>, <code>medium</code>, or <code>high</code>. A request that omits it is priced at <code>medium</code> and that tier is sent to the provider — pass it explicitly to select another tier.</td></tr><tr><td><code>n</code></td><td>integer</td><td>GPT Image models only. Number of images to generate, between 1 and 10. An omitted value is priced as 1. Billed per image.</td></tr><tr><td><code>response_format</code></td><td>object</td><td>Controls how the image is returned. Set <code>type</code> to <code>base64</code> for base64-encoded image data. Whether <code>type: url</code> returns a hosted image URL depends on the model and the upstream provider — do not rely on it.</td></tr><tr><td><code>aspect_ratio</code></td><td>string</td><td>Width-to-height ratio of the generated image. Common values: <code>1:1</code> (square), <code>16:9</code>, <code>9:16</code>, <code>4:3</code>, <code>3:4</code>. Model-dependent, and not applied by GPT Image models — use <code>size</code> instead.</td></tr></tbody></table>

**Response Format**

```json
{
  "id": "817433aba3f1d7ab268d28bf9c8958ea",
  "object": "chat.completion",
  "created": 1768276116,
  "model": "google/gemini-2.5-flash-image",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "",
        "images": [
            {
                "url":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAQACAIAAADwf...",
                "type":"base64",
                "revised_prompt":""
            }
        ]
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 623,
    "completion_tokens": 56,
    "total_tokens": 679,
    "tps":166.64,
    "ttft":7.86,
    "image_count":1
  }
}
```

#### Image-to-image

With Nano banana models, you can provide an image and use text prompts to add, remove, or modify elements, change the style, or adjust the color grading. GPT Image models support the same editing workflow through the OpenAI-compatible `/v1/openai/images/edits` endpoint — see *OpenAI-compatible image endpoints* below.

**Generating images**

```bash
curl -X POST "https://api.commonstack.ai/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <api-key>" \
  -d '{
    "model": "google/gemini-2.5-flash-image",
    "messages": [
      {
        "role": "user",
        "content": [
          {
            "type": "image_url",
            "image_url": {
                "url": "https://images.pdimagearchive.org/essays/propagating-propaganda/aquaticlife219161917baus_0195-edit.jpg?width=1580&height=800"
            }
          },
          {
            "type": "text", 
            "text": "Edit this image and change the background color to white."
          }
        ]
      }
    ],
    "response_format": {
      "type": "base64"
    }
  }'
```

**Request Parameters**

<table><thead><tr><th width="158.20703125">Parameter</th><th width="121.62890625">Type</th><th>Description</th></tr></thead><tbody><tr><td><code>model</code></td><td>string</td><td><strong>Required.</strong> The image model ID (e.g. <code>google/gemini-2.5-flash-image</code>, <code>google/gemini-3-pro-image-preview</code>, <code>openai/gpt-image-2</code>, <code>openai/gpt-image-2.5-flare</code>, <code>openai/gpt-image-2.5-sunburst</code>).</td></tr><tr><td><code>messages</code></td><td>array</td><td><strong>Required.</strong> Message list; the image prompt is the <code>content</code> of a <code>user</code> message.</td></tr><tr><td><code>response_format</code></td><td>object</td><td>Controls how the image is returned. Set <code>type</code> to <code>base64</code> for base64-encoded image data. Whether <code>type: url</code> returns a hosted image URL depends on the model and the upstream provider — do not rely on it.</td></tr></tbody></table>

**Response Format**

```json
{
  "id": "817433aba3f1d7ab268d28bf9c8958ea",
  "object": "chat.completion",
  "created": 1768276116,
  "model": "google/gemini-2.5-flash-image",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "",
        "images": [
            {
                "url":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAQACAIAAADwf...",
                "type":"base64",
                "revised_prompt":""
            }
        ]
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 623,
    "completion_tokens": 56,
    "total_tokens": 679,
    "tps":166.64,
    "ttft":7.86,
    "image_count":1
  }
}
```

#### OpenAI-compatible image endpoints

If you use the official OpenAI SDKs, or already send an OpenAI-shaped image request, use the native Images endpoints. The Images endpoints live under `/v1/openai`, so point the SDK at `base_url="https://api.commonstack.ai/v1/openai"` and `client.images.generate(...)` / `client.images.edit(...)` call them directly; chat and vision requests keep the `https://api.commonstack.ai/v1` base URL used in the examples above. The platform does not forward the body byte-for-byte: it validates the parameters, maps `model` to the provider deployment, and fills in the `quality` tier used for pricing when the request omits it.

* `POST /v1/openai/images/generations` — generate images from a text prompt.
* `POST /v1/openai/images/edits` — edit existing images. Send `multipart/form-data` with one `image` part per input image (up to 16), or a JSON body with base64 / `image_url` references.

  `response_format` is **not accepted** on these endpoints — the request is rejected with `400` before it reaches the provider, and images always come back as `b64_json`:

```json
{
  "error": {
    "code": "unknown_parameter",
    "message": "Unknown parameter: 'response_format'.",
    "param": "response_format",
    "type": "invalid_request_error"
  }
}
```

**Generating images**

```bash
curl -X POST "https://api.commonstack.ai/v1/openai/images/generations" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <api-key>" \
  -d '{
    "model": "openai/gpt-image-2.5-flare",
    "prompt": "A serene mountain landscape at sunset with a lake in the foreground",
    "n": 1,
    "size": "1024x1024",
    "quality": "medium"
  }'
```

**Request Parameters**

<table><thead><tr><th width="158.20703125">Parameter</th><th width="121.62890625">Type</th><th>Description</th></tr></thead><tbody><tr><td><code>model</code></td><td>string</td><td><strong>Required.</strong> The image model ID (e.g. <code>openai/gpt-image-2</code>, <code>openai/gpt-image-2.5-flare</code>, <code>openai/gpt-image-2.5-sunburst</code>).</td></tr><tr><td><code>prompt</code></td><td>string</td><td><strong>Required.</strong> Text description of the desired image.</td></tr><tr><td><code>image</code></td><td>file, or array of files</td><td><strong>Required for <code>/edits</code>.</strong> The image(s) to edit, up to 16. Repeat the <code>image</code> field in the multipart body to send more than one.</td></tr><tr><td><code>mask</code></td><td>file</td><td>Optional, <code>/edits</code> only. PNG whose fully transparent areas mark the region to edit.</td></tr><tr><td><code>n</code></td><td>integer</td><td>Optional. Number of images to generate, between 1 and 10. Defaults to 1. Billed per image.</td></tr><tr><td><code>size</code></td><td>string</td><td>Optional. <code>1024x1024</code> (also the tier used for pricing when omitted), <code>1536x1024</code>, or <code>1024x1536</code>. An unsupported size is rejected with <code>400</code>.</td></tr><tr><td><code>quality</code></td><td>string</td><td>Optional. <code>low</code>, <code>medium</code>, or <code>high</code>. A request that omits it is priced at <code>medium</code>.</td></tr></tbody></table>

**Editing images**

```bash
curl -X POST "https://api.commonstack.ai/v1/openai/images/edits" \
  -H "Authorization: Bearer <api-key>" \
  -F "model=openai/gpt-image-2.5-flare" \
  -F "image=@room.png" \
  -F "image=@cat.png" \
  -F "prompt=Put the cat in the room and keep the existing lighting" \
  -F "size=1024x1024" \
  -F "quality=medium" \
  -F "n=1"
```

**Response Format**

```json
{
  "created": 1768276116,
  "background": "opaque",
  "data": [
    {
      "b64_json": "iVBORw0KGgoAAAANSUhEUgAABAAAAAQACAIAAADwf...",
      "generation_id": "..."
    }
  ],
  "output_format": "png",
  "quality": "medium",
  "size": "1536x1024",
  "usage": {
    "input_tokens": 12,
    "input_tokens_details": {
      "image_tokens": 0,
      "text_tokens": 12
    },
    "output_tokens": 343,
    "output_tokens_details": {
      "image_tokens": 343,
      "text_tokens": 0
    },
    "total_tokens": 355
  }
}
```

The `size` in the response reports the dimensions the provider actually generated, which may differ from the requested `size`.

#### Estimating cost

`POST /v1/estimate` returns the amount a generation request would pre-authorize, without submitting the task and without creating a billing record. It is the pre-authorization amount, not the final charge. The response is that amount plus a verbatim echo of the parameters.

```bash
curl -X POST "https://api.commonstack.ai/v1/estimate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <api-key>" \
  -d '{
    "provider": "openai",
    "model": "openai/gpt-image-2.5-flare",
    "params": {
      "size": "1024x1024",
      "quality": "medium",
      "n": 1
    }
  }'
```

```json
{
  "total_usd": 0.053,
  "params": {
    "size": "1024x1024",
    "quality": "medium",
    "n": 1
  }
}
```

`provider` is the model family — `openai` for GPT Image models, `google` for Nano Banana models, `kling` / `seedance` / `vidu` for video models. `params` carries the billing dimensions of that family: `size` / `quality` / `n` for GPT Image models, `size` / `n` for Nano Banana models, `duration` / `resolution` / `audio` for video models. Unknown parameters are rejected with `400`.


---

# Agent Instructions
This documentation is published with GitBook. GitBook is the documentation platform designed so that both humans and AI agents can read, navigate, and reason over technical content effectively. Learn more at gitbook.com.

## Querying This Documentation
If you need additional information that is not directly available in this page, you can query the documentation by asking a question.

Perform an HTTP GET request on the following URL with the `ask` and `goal` query parameters:

```
GET https://docs.commonstack.ai/user-guide/vision-and-image-generation.md?ask=<question>&goal=<user_goal>
```

`ask` is the immediate question: it should be specific, self-contained, and written in natural language.
`goal` is what the user is ultimately trying to achieve, the reason they need the answer. Sharing it helps GitBook give you a better, more relevant answer. A goal is most helpful when it describes the outcome the user wants rather than restating the question. For example, with `ask=how do I create an API token`, a goal like `automate deployments from our CI pipeline` lets GitBook tailor the answer to that use case.

The response will contain a direct answer to the question and relevant excerpts and sources from the documentation.

Use this mechanism when the answer is not explicitly present in the current page, you need clarification or additional context, or you want to retrieve related documentation sections.
