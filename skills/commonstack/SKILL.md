---
name: commonstack
description: >-
  Unified LLM API gateway integration guide and reference for Commonstack
  (docs.commonstack.ai). Use when the user asks to integrate, configure, or
  call Commonstack APIs (OpenAI-compatible, Anthropic-compatible, or Gemini-compatible
  endpoints), configure Claude Code/Codex/Cursor/SDKs with Commonstack, use
  UncommonRoute smart routing, or generate images/video via Commonstack.
---

# Commonstack

Commonstack is a unified LLM API gateway providing access to models from OpenAI, Anthropic, Google, DeepSeek, MiniMax, Zhipu, xAI, and more through one API key and standardized protocol endpoints.

## Base URLs & Authentication

Use one Commonstack API key (created at <https://commonstack.ai>) across all protocols:

| Protocol | Base URL | Auth Header |
| :--- | :--- | :--- |
| **OpenAI-compatible** | `https://api.commonstack.ai/v1` | `Authorization: Bearer <API_KEY>` |
| **Anthropic-compatible** | `https://api.commonstack.ai` | `x-api-key: <API_KEY>` (+ `anthropic-version: 2023-06-01`) |
| **Gemini-compatible** | `https://api.commonstack.ai/google` | `x-goog-api-key: <API_KEY>` (or `Authorization: Bearer <API_KEY>`) |

## Model IDs

Always use the `provider/model-name` format (e.g., `openai/gpt-4.1`, `anthropic/claude-sonnet-4-20250514`, `anthropic/claude-opus-4-6`, `google/gemini-2.5-flash`, `deepseek/deepseek-r1`).

Fetch live model slugs programmatically:

```bash
curl https://api.commonstack.ai/v1/models \
  -H "Authorization: Bearer YOUR_API_KEY"
```

## Quick SDK Integration

### OpenAI SDK (Python / TypeScript)

```python
from openai import OpenAI

client = OpenAI(
    api_key="YOUR_API_KEY",
    base_url="https://api.commonstack.ai/v1",
)
response = client.chat.completions.create(
    model="openai/gpt-4.1",
    messages=[{"role": "user", "content": "Hello!"}],
)
```

### Anthropic SDK / Claude Code

```bash
export ANTHROPIC_BASE_URL="https://api.commonstack.ai"
export ANTHROPIC_API_KEY="YOUR_API_KEY"
```

```python
import anthropic

client = anthropic.Anthropic(
    api_key="YOUR_API_KEY",
    base_url="https://api.commonstack.ai",
)
message = client.messages.create(
    model="anthropic/claude-sonnet-4-20250514",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hello!"}],
)
```

### Gemini-Compatible REST

```bash
POST https://api.commonstack.ai/google/v1beta/models/google/gemini-2.5-flash:generateContent
```

## Multimodal & Smart Routing

- **Vision & Image Generation:** OpenAI Chat Completions (`image_url` for vision; models like `google/gemini-2.5-flash-image` / `google/gemini-3-pro-image-preview` for generation) and `/v1/openai/images/edits`. See [vision-image.md](./references/vision-image.md).
- **Video Generation (Async):** Start with `POST /v1/chat/completions` (e.g., `kling/kling-video-o1`, `Bytedance-seed/doubao-seedance-2-0-260128`, `google/veo-3.1-generate-preview`) and poll `POST /v1/chat/task/status` until `succeed`. See [video-generation.md](./references/video-generation.md).
- **Smart Routing (`uncommon-route`):** Local difficulty classifier that routes `uncommon-route/auto`, `uncommon-route/fast`, or `uncommon-route/best` across models via `http://localhost:8403`. See [smart-routing.md](./references/smart-routing.md).

## Querying Live Documentation

- Full index: `https://docs.commonstack.ai/llms.txt`
- Append `.md` to any docs page URL to fetch raw Markdown.
- Query GitBook directly: `GET https://docs.commonstack.ai/overview/readme.md?ask=<question>&goal=<user_goal>`
- Docs MCP server: `https://docs.commonstack.ai/~gitbook/mcp`

## Local References

- [Quickstart](./references/quickstart.md)
- [Authentication](./references/authentication.md)
- [Models & Pricing](./references/models-and-pricing.md)
- [Parameters Reference](./references/parameters-reference.md)
- [Anthropic SDK Compatibility](./references/anthropic-sdk-compatibility.md)
- [Google Gemini Compatibility](./references/google-gemini-models-compatibility.md)
- [OpenAI Responses Compatible](./references/openai-responses-compatible.md)
- [Smart Routing (UncommonRoute)](./references/smart-routing.md)
- [Vision & Image Generation](./references/vision-image.md)
- [Video Generation](./references/video-generation.md)
- [Full Docs Index (llms.txt)](./references/llms.txt)
