> For the complete documentation index, see [llms.txt](https://docs.commonstack.ai/llms.txt). Markdown versions of documentation pages are available by appending `.md` to page URLs; this page is available as [Markdown](https://docs.commonstack.ai/user-guide/parameters-reference.md). Agents can also search and read this documentation through its [MCP server](https://docs.commonstack.ai/~gitbook/mcp).

# Parameters Reference

#### Request Parameters

<table><thead><tr><th width="122.4609375">Parameter</th><th width="114.62109375">Type</th><th width="117.26953125">Range</th><th width="79.37109375">Default</th><th>Description</th></tr></thead><tbody><tr><td>temperature</td><td><code>float</code>, optional</td><td><code>[0.0, 2.0]</code></td><td><code>1.0</code></td><td>Sampling temperature. Lower values result in more deterministic outputs; higher values produce more random and diverse outputs.</td></tr><tr><td>max_tokens</td><td><code>int</code>, optional</td><td><code>1</code> or more</td><td><code>10000</code></td><td>The maximum number of tokens to generate. The upper limit is the model's context length minus the number of prompt tokens.</td></tr><tr><td>top_p</td><td><code>float</code>, optional</td><td><code>(0.0, 1.0]</code></td><td><code>0.9</code></td><td>Nucleus sampling parameter. The model selects only from the most probable tokens whose cumulative probability exceeds this threshold.</td></tr><tr><td>top_k</td><td><code>int</code>, optional</td><td><code>[1, 1000]</code></td><td><code>40</code></td><td>At each decoding step, the model selects only from the <code>k</code> tokens with the highest probabilities.</td></tr><tr><td>presence_penalty</td><td><code>float</code>, optional</td><td><code>[-2.0, 2.0]</code></td><td><code>0.0</code></td><td>Adjusts prediction based on whether a token has appeared in the input. Negative values encourage repetition.</td></tr><tr><td>frequency_penalty</td><td><code>float</code>, optional</td><td><code>[-2.0, 2.0]</code></td><td><code>0.0</code></td><td>Adjusts prediction based on the frequency of a token's appearance in the input. Negative values encourage repetition.</td></tr><tr><td>stop</td><td><code>string</code>/<code>array</code>, optional</td><td>-</td><td>-</td><td>Stop sequences. The model stops generating immediately if it produces any content included in this sequence.</td></tr><tr><td>tools</td><td><code>array</code>, optional</td><td>-</td><td>-</td><td>A list of tools (functions) that the model can call.</td></tr><tr><td>tool_choice</td><td><code>string</code>/<code>object</code>, optional</td><td>-</td><td>-</td><td>Controls tool calling behavior (e.g., <code>"none"</code>, <code>"auto"</code>, <code>"required"</code>, or a specific tool).</td></tr><tr><td>reasoning</td><td><code>object</code>, optional</td><td>-</td><td>-</td><td>Configures reasoning (Chain of Thought) behavior for advanced models.</td></tr><tr><td>system_prompt</td><td><code>string</code>, optional</td><td>-</td><td>-</td><td>Overrides the default system prompt.</td></tr></tbody></table>


---

# Agent Instructions
This documentation is published with GitBook. GitBook is the documentation platform designed so that both humans and AI agents can read, navigate, and reason over technical content effectively. Learn more at gitbook.com.

## Querying This Documentation
If you need additional information that is not directly available in this page, you can query the documentation by asking a question.

Perform an HTTP GET request on the following URL with the `ask` and `goal` query parameters:

```
GET https://docs.commonstack.ai/user-guide/parameters-reference.md?ask=<question>&goal=<user_goal>
```

`ask` is the immediate question: it should be specific, self-contained, and written in natural language.
`goal` is what the user is ultimately trying to achieve, the reason they need the answer. Sharing it helps GitBook give you a better, more relevant answer. A goal is most helpful when it describes the outcome the user wants rather than restating the question. For example, with `ask=how do I create an API token`, a goal like `automate deployments from our CI pipeline` lets GitBook tailor the answer to that use case.

The response will contain a direct answer to the question and relevant excerpts and sources from the documentation.

Use this mechanism when the answer is not explicitly present in the current page, you need clarification or additional context, or you want to retrieve related documentation sections.
