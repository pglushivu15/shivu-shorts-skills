> For the complete documentation index, see [llms.txt](https://docs.commonstack.ai/llms.txt). Markdown versions of documentation pages are available by appending `.md` to page URLs; this page is available as [Markdown](https://docs.commonstack.ai/user-guide/google-gemini-models-compatibility.md). Agents can also search and read this documentation through its [MCP server](https://docs.commonstack.ai/~gitbook/mcp).

# Google Gemini Models Compatibility

This guide is for users who want to call Gemini models through the CommonStack Gemini-compatible gateway.

### Supported Models

The following models are currently supported:

* `google/gemini-3.1-pro-preview`
* `google/gemini-3.1-flash-lite-preview`
* `google/gemini-3-flash-preview`
* `google/gemini-2.5-flash`
* `google/gemini-2.5-pro`

Image generation models supported:

* `google/gemini-3.1-flash-image-preview`
* `google/gemini-2.5-flash-image`
* `google/gemini-3-pro-image-preview`

### Access Method

#### Base URL

Production:

```
https://api.commonstack.ai/google
```

#### Authentication

The CommonStack Gemini-compatible gateway supports the following two ways to pass an Access Key:

**Method 1 (Recommended)**

```
x-goog-api-key: <ACCESS_KEY>
```

**Method 2 (Compatible)**

```
Authorization: Bearer <ACCESS_KEY>
```

> Notes:
>
> * The examples in this document use `x-goog-api-key` as the primary approach
> * In both cases, `<ACCESS_KEY>` must be a CommonStack Access Key

#### Path Format

Non-streaming:

```
POST /v1beta/models/{model}:generateContent
```

Streaming:

```
POST /v1beta/models/{model}:streamGenerateContent
```

Example:

```
POST https://api.commonstack.ai/google/v1beta/models/google/gemini-2.5-flash:generateContent
```

### Request Body Format

Requests follow the Gemini `generateContent` style. The most common shape is:

```json
{
  "contents": [
    {
      "role": "user",
      "parts": [
        {
          "text": "Hello, please introduce yourself in one sentence."
        }
      ]
    }
  ]
}
```

For multi-turn conversations, append prior turns to the `contents` array.

### curl Examples

#### Non-streaming text generation

```bash
curl --location --request POST 'https://api.commonstack.ai/google/v1beta/models/google/gemini-2.5-flash:generateContent' \
  --header 'x-goog-api-key: <ACCESS_KEY>' \
  --header 'Content-Type: application/json' \
  --data-raw '{
    "contents": [
      {
        "role": "user",
        "parts": [
          {
            "text": "Explain how AI works in a few words."
          }
        ]
      }
    ]
  }'
```

#### Multi-turn conversation

```bash
curl --location --request POST 'https://api.commonstack.ai/google/v1beta/models/google/gemini-2.5-pro:generateContent' \
  --header 'x-goog-api-key: <ACCESS_KEY>' \
  --header 'Content-Type: application/json' \
  --data-raw '{
    "contents": [
      {
        "role": "user",
        "parts": [
          { "text": "Hello." }
        ]
      },
      {
        "role": "model",
        "parts": [
          { "text": "Hello! How can I help you today?" }
        ]
      },
      {
        "role": "user",
        "parts": [
          { "text": "Please write a four-line poem about the ocean." }
        ]
      }
    ]
  }'
```

#### Streaming output

```bash
curl -N --location --request POST 'https://api.commonstack.ai/google/v1beta/models/google/gemini-2.5-flash:streamGenerateContent' \
  --header 'x-goog-api-key: <ACCESS_KEY>' \
  --header 'Content-Type: application/json' \
  --data-raw '{
    "contents": [
      {
        "role": "user",
        "parts": [
          {
            "text": "Tell me a short story about the moon."
          }
        ]
      }
    ]
  }'
```

### Python Examples (Official Google SDK)

The examples below use the official Google Python SDK: `google-genai`.

Install:

```bash
pip install google-genai
```

#### Non-streaming call

```python
from google import genai

ACCESS_KEY = "<ACCESS_KEY>"
BASE_URL = "https://api.commonstack.ai/google"

client = genai.Client(
    vertexai=True,
    http_options={
        "base_url": BASE_URL,
        "headers": {
            "x-goog-api-key": ACCESS_KEY,
        },
    },
)

response = client.models.generate_content(
    model="google/gemini-2.5-flash",
    contents="Explain how AI works in a few words.",
)

print(response.text)
client.close()
```

#### Multi-turn conversation

```python
from google import genai

ACCESS_KEY = "<ACCESS_KEY>"
BASE_URL = "https://api.commonstack.ai/google"

client = genai.Client(
    vertexai=True,
    http_options={
        "base_url": BASE_URL,
        "headers": {
            "x-goog-api-key": ACCESS_KEY,
        },
    },
)

response = client.models.generate_content(
    model="google/gemini-2.5-pro",
    contents=[
        {
            "role": "user",
            "parts": [{"text": "Hello."}],
        },
        {
            "role": "model",
            "parts": [{"text": "Hello! How can I help you today?"}],
        },
        {
            "role": "user",
            "parts": [{"text": "Please summarize cloud computing in 3 bullet points."}],
        },
    ],
)

print(response.text)
client.close()
```

#### Streaming call

```python
from google import genai

ACCESS_KEY = "<ACCESS_KEY>"
BASE_URL = "https://api.commonstack.ai/google"

client = genai.Client(
    vertexai=True,
    http_options={
        "base_url": BASE_URL,
        "headers": {
            "x-goog-api-key": ACCESS_KEY,
        },
    },
)

for chunk in client.models.generate_content_stream(
    model="google/gemini-2.5-flash",
    contents="Tell me a story in 200 words.",
):
    print(chunk.text, end="")

client.close()
```

### Image Gen Examples

#### Non-streaming call

```bash
curl POST 'https://api.commonstack.ai/google/v1beta/models/{model}:generateContent' \
--header 'x-goog-api-key: <ACCESS_KEY>' \
--data-raw '{
    "contents": [
        {
            "parts": [
                {
                    "text": "Create a modern, minimalist logo for a coffee shop called The Daily Grind. The text should be in a clean, bold, sans-serif font. The color scheme is black and white. Put the logo in a circle. Use a coffee bean in a clever way."
                }
            ]
        }
    ]
}'
```

**Response**

```bash
{
  "candidates": [
    {
      "content": {
        "parts": [
          {
            "inlineData": {
              "data": "/9j/4AAQSkZJRgABAQEBLAEsAPQFkF........."
            }
          ],
          "role": "model"
        },
        "finishReason": "STOP"
      }
    ],
    "modelVersion": "google/gemini-3-pro-image-preview",
    "responseId": "O8HVabChBqa7qfkPq8zu6As",
    "usageMetadata": {
      "candidatesTokenCount": 1230,
      "candidatesTokensDetails": [
        {
          "modality": "IMAGE",
          "tokenCount": 1120
        }
      ],
      "promptTokenCount": 58,
      "promptTokensDetails": [
        {
          "modality": "TEXT",
          "tokenCount": 58
        }
      ],
      "thoughtsTokenCount": 168,
      "totalTokenCount": 1456
    }
  }
```

#### Streaming call

```bash
curl --location --request POST 'https://api.commonstack.ai/google/v1beta/models/{model}:streamGenerateContent' \
--header 'x-goog-api-key: <ACCESS_KEY>' \
--data-raw '{
  "contents": [
    {
      "parts": [
        {
          "text": "Create a modern, minimalist logo for a coffee shop called The Daily Grind. The text should be in a clean, bold, sans-serif font. The color scheme is black and white. Put the logo in a circle. Use a coffee bean in a clever way."
        }
      ]
    }
  ]
}'
```

**Response**

```
data: {"candidates":[{"content":{"parts":[{"inlineData":{"data":"/9j/4AAQSkZJRgABAQEBLAEsAAD/6xeJSlAAAQAAAAEAABd/anVtYgAAAB5qdW1kYzJwYQARABCAAACqADibcQNjMnBhAAAAF1lqdW1iAAAAR2p1bWRjMm1hABEAEIAAAKoAOJtxA3VybjpjMnBhOmFkYWU4NGY2LWVhOTMtMzYwNS1kZjFmLTRjMTRlZTkyMmJkMwAAABMCanVtYgAAAChqdW1kYzJjcwARABCAAACqADruPIAno3iAN/x7y4EUeqjyBwoqj6VaiXEg9K9H9/HdCjgiE5w==............"}],"role":"model"}}],"modelVersion":"google/gemini-3.1-flash-image-preview","responseId":"JWrYaYT1PPLjjuMPyZvm6Qg","usageMetadata":{"candidatesTokenCount":1508,"candidatesTokensDetails":[{"modality":"IMAGE","tokenCount":1120}],"promptTokenCount":55,"promptTokensDetails":[{"modality":"TEXT","tokenCount":55}],"totalTokenCount":1563}}

data: {"candidates":[{"content":{"parts":[{}],"role":"model"},"finishReason":"STOP"}],"modelVersion":"google/gemini-3.1-flash-image-preview","responseId":"JWrYaYT1PPLjjuMPyZvm6Qg","usageMetadata":{"candidatesTokenCount":1508,"candidatesTokensDetails":[{"modality":"IMAGE","tokenCount":1120}],"promptTokenCount":55,"promptTokensDetails":[{"modality":"TEXT","tokenCount":55}],"totalTokenCount":1563}}
```

### Notes

#### How should I specify the model?

Use the full model name, for example:

* `google/gemini-2.5-flash`
* `google/gemini-2.5-pro`

#### Which endpoint should I use?

* Use `generateContent` for standard synchronous requests
* Use `streamGenerateContent` for SSE streaming responses

#### Is the request format Gemini-compatible?

Yes. CommonStack exposes Gemini-style `generateContent` / `streamGenerateContent` endpoints, so you can structure `contents`, `role`, and `parts` the same way as in Gemini-style requests.

#### Which header should I use for the Access Key?

Recommended:

```
x-goog-api-key: <ACCESS_KEY>
```

Also supported:

```
Authorization: Bearer <ACCESS_KEY>
```

### References

* Google Gen AI Python SDK: <https://googleapis.github.io/python-genai/>
* Gemini API Reference: <https://ai.google.dev/api>
* Gemini image generation guide: <https://ai.google.dev/gemini-api/docs/image-generation>


---

# Agent Instructions
This documentation is published with GitBook. GitBook is the documentation platform designed so that both humans and AI agents can read, navigate, and reason over technical content effectively. Learn more at gitbook.com.

## Querying This Documentation
If you need additional information that is not directly available in this page, you can query the documentation by asking a question.

Perform an HTTP GET request on the following URL with the `ask` and `goal` query parameters:

```
GET https://docs.commonstack.ai/user-guide/google-gemini-models-compatibility.md?ask=<question>&goal=<user_goal>
```

`ask` is the immediate question: it should be specific, self-contained, and written in natural language.
`goal` is what the user is ultimately trying to achieve, the reason they need the answer. Sharing it helps GitBook give you a better, more relevant answer. A goal is most helpful when it describes the outcome the user wants rather than restating the question. For example, with `ask=how do I create an API token`, a goal like `automate deployments from our CI pipeline` lets GitBook tailor the answer to that use case.

The response will contain a direct answer to the question and relevant excerpts and sources from the documentation.

Use this mechanism when the answer is not explicitly present in the current page, you need clarification or additional context, or you want to retrieve related documentation sections.
