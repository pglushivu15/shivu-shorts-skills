> For the complete documentation index, see [llms.txt](https://docs.commonstack.ai/llms.txt). Markdown versions of documentation pages are available by appending `.md` to page URLs; this page is available as [Markdown](https://docs.commonstack.ai/user-guide/authentication.md). Agents can also search and read this documentation through its [MCP server](https://docs.commonstack.ai/~gitbook/mcp).

# Authentication

All Commonstack API requests require an API key. You can generate one from your dashboard at [commonstack.ai](https://commonstack.ai).

### **Base URL**

```
https://api.commonstack.ai/v1
```

### **Auth header**

Use the `Authorization` header with your API key:

```
Authorization: Bearer YOUR_API_KEY
```

### **Example**

```bash
curl https://api.commonstack.ai/v1/chat/completions \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai/gpt-4.1",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

### **Using the Anthropic SDK**

If you prefer to use the Anthropic SDK, see the [Anthropic SDK Compatibility](https://docs.commonstack.ai/user-guide/anthropic-sdk-compatibility.md) page for setup instructions.

{% hint style="info" %}

#### **Notes**

* The same API key works for all models across all providers.
* Keep your API key secure. Do not expose it in client-side code or public repositories.
* You can create multiple keys with different expiry dates and usage limits from your [dashboard](https://commonstack.ai). See [Account & API Keys](https://docs.commonstack.ai/platform/account-and-api-keys.md).
  {% endhint %}


---

# Agent Instructions
This documentation is published with GitBook. GitBook is the documentation platform designed so that both humans and AI agents can read, navigate, and reason over technical content effectively. Learn more at gitbook.com.

## Querying This Documentation
If you need additional information that is not directly available in this page, you can query the documentation by asking a question.

Perform an HTTP GET request on the following URL with the `ask` and `goal` query parameters:

```
GET https://docs.commonstack.ai/user-guide/authentication.md?ask=<question>&goal=<user_goal>
```

`ask` is the immediate question: it should be specific, self-contained, and written in natural language.
`goal` is what the user is ultimately trying to achieve, the reason they need the answer. Sharing it helps GitBook give you a better, more relevant answer. A goal is most helpful when it describes the outcome the user wants rather than restating the question. For example, with `ask=how do I create an API token`, a goal like `automate deployments from our CI pipeline` lets GitBook tailor the answer to that use case.

The response will contain a direct answer to the question and relevant excerpts and sources from the documentation.

Use this mechanism when the answer is not explicitly present in the current page, you need clarification or additional context, or you want to retrieve related documentation sections.
