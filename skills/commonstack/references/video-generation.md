> For the complete documentation index, see [llms.txt](https://docs.commonstack.ai/llms.txt). Markdown versions of documentation pages are available by appending `.md` to page URLs; this page is available as [Markdown](https://docs.commonstack.ai/user-guide/video-generation.md). Agents can also search and read this documentation through its [MCP server](https://docs.commonstack.ai/~gitbook/mcp).

# Video Generation

Commonstack supports video generation through the OpenAI-compatible Videos API, where the underlying model provides the capability.

* **Text-to-video**: Create new videos from natural language prompts.
* **Image-to-video**: Use a reference image to guide the opening frame and overall composition.
* **Character consistency**: Reuse uploaded non-human character assets across multiple generations.
* **Video extension**: Continue an existing completed clip while preserving scene continuity.
* **Video editing**: Apply targeted changes to an existing generated video.

{% hint style="info" %}
**Billing**

For simplicity, video generation is billed by token usage at the rate of:\
\
$1/1 million tokens for models priced in USD.\
¥1/100K tokens for models priced in RMB. (roughly $1.4/1 million tokens)\
\
Your token usage depends on the selected model, prompt context, resolution, video duration and other factors. So longer clips and higher resolutions cost more than short 720p renders.
{% endhint %}

{% hint style="info" %}
**Async workflow**

Video generation is asynchronous. Start a job with `POST /chat/completions`, poll `POST /chat/task/status` until the status becomes `succeed`, then download the result from returned video url.
{% endhint %}

#### Creating a video

Create videos directly from text prompts and images (optional) using supported video models such as `openai/sora-2` and `kling/kling-video-o1`.

```bash
curl -X POST "https://api.commonstack.ai/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <api-key>" \
  -d '{
    "model": "kling/kling-video-o1",
    "messages": [
      {
        "role": "user",
        "content": [
          {
            "type": "image_url",
            "image_url": {
                "url": "https://images.pdimagearchive.org/essays/propagating-propaganda/aquaticlife219161917baus_0195-edit.jpg?width=1580&height=800"
            },
            "role": "first_frame"
          },
          {
            "type": "video_url",
            "video_url": {
                "url": "https://commonstack.ai/video/sample.mp4"
            },
            "role": "reference_video"
          },
          {
            "type": "audio_url",
            "audio_url": {
                "url": "https://commonstack.ai/video/sample.mp3"
            },
            "role": "reference_audio"
          },
          {
            "type": "text", 
            "text": "A serene mountain landscape at sunset with a lake in the foreground"
          }
        ]
      }
    ],
    "aspect_ratio": "16:9",
    "duration": 5,
    "resolution": "720p",
    "size": "1280x720",
    "generate_audio": true,
  }'
```

#### Request Parameters

<table><thead><tr><th width="158.20703125">Parameter</th><th width="121.62890625">Type</th><th>Description</th></tr></thead><tbody><tr><td><code>model</code></td><td>string</td><td><strong>Required.</strong> The video model ID. <code>Bytedance-seed/doubao-seedance-2-0-260128</code>, <code>kling/kling-video-o1</code>, <code>google/veo-3.1-generate-preview</code>.</td></tr><tr><td><code>messages</code></td><td>array</td><td><strong>Required.</strong> Standard chat message list. The video prompt is placed in the <code>content</code> array of a <code>user</code> message.</td></tr><tr><td><code>messages[].content[].type</code></td><td>string</td><td>Content item type. Supported values in this example are <code>text</code>, <code>image_url</code>, <code>video_url</code>, and <code>audio_url</code>.</td></tr><tr><td><code>messages[].content[].text</code></td><td>string</td><td>The natural language video prompt describing the subject, motion, camera behavior, setting, and style.</td></tr><tr><td><code>messages[].content[].image_url.url</code></td><td>string</td><td>Reference image URL. This is optional and can be used to guide the first frame or overall composition.</td></tr><tr><td><code>messages[].content[].video_url.url</code></td><td>string</td><td>Optional reference video URL. Use this when you want the generation to follow the motion, pacing, or scene style of an existing video. <strong>Applicable only to the Seedance 2.0 model.</strong></td></tr><tr><td><code>messages[].content[].audio_url.url</code></td><td>string</td><td>Optional reference audio URL. Use this when you want the generation to align with a provided soundtrack, speech, or other audio reference. <strong>Applicable only to the Seedance 2.0 model.</strong></td></tr><tr><td><code>messages[].content[].role</code></td><td>string</td><td>Optional content role. In this example, <code>first_frame</code> indicates the starting frame reference, <code>last_frame</code> indicates an ending frame reference, <code>reference_video</code> indicates a video reference, and <code>reference_audio</code> indicates an audio reference.</td></tr><tr><td><code>aspect_ratio</code></td><td>string</td><td>Output aspect ratio, such as <code>16:9</code> or <code>9:16</code>.</td></tr><tr><td><code>duration</code></td><td>integer</td><td>Requested video length in seconds.</td></tr><tr><td><code>resolution</code></td><td>string</td><td>Target render quality, for example <code>720p</code> or other model-supported resolutions.</td></tr><tr><td><code>size</code></td><td>string</td><td>Output dimensions. Only <code>1280x720</code>, <code>1080x1920</code>, and <code>1920x1080</code> are supported.</td></tr><tr><td><code>generate_audio</code></td><td>boolean</td><td>Whether the model should generate audio together with the video output.</td></tr></tbody></table>

#### Response Format

```json
{
  "id": "863837351066898507",
  "object": "chat.completion",
  "created": 1773983392,
  "model": "kling/kling-video-o1",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Task generated: 863837351066898507"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 0,
    "completion_tokens": 0,
    "total_tokens": 0,
    "ttft": 1.74
  },
  "data": null,
  "task_usage": null
}
```

The `id` in the response is the generated task ID. Use this task ID for subsequent polling or result retrieval in your video generation workflow.

#### Monitoring progress and downloading the result

```bash
curl -X POST "https://api.commonstack.ai/v1/chat/task/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <api-key>" \
  -d '{
    "model": "kling/kling-video-o1",
    "task_id": "863837351066898507"
  }'
```

#### Response Format

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": "863837351066898507",
    "model": "kling/kling-video-o1",
    "status": "succeed",
    "content": {
      "video_url": "https://v1-fdl.kechuangai.com/ksc2/xNDrIv849So6KhsDQPRJBZoi...",
      "last_frame_url": "",
      "file_url": ""
    },
    "usage": {
      "prompt_tokens": 0,
      "completion_tokens": 10000,
      "total_tokens": 10000
    },
    "frames": null,
    "framespersecond": null,
    "created_at": 1773983392598
  }
}
```

When `data.status` is `succeed`, use `data.content.video_url` to download the generated video.

Finished videos should be downloaded promptly if you need long-term storage. Upstream download URLs are time-limited.


---

# Agent Instructions
This documentation is published with GitBook. GitBook is the documentation platform designed so that both humans and AI agents can read, navigate, and reason over technical content effectively. Learn more at gitbook.com.

## Querying This Documentation
If you need additional information that is not directly available in this page, you can query the documentation by asking a question.

Perform an HTTP GET request on the following URL with the `ask` and `goal` query parameters:

```
GET https://docs.commonstack.ai/user-guide/video-generation.md?ask=<question>&goal=<user_goal>
```

`ask` is the immediate question: it should be specific, self-contained, and written in natural language.
`goal` is what the user is ultimately trying to achieve, the reason they need the answer. Sharing it helps GitBook give you a better, more relevant answer. A goal is most helpful when it describes the outcome the user wants rather than restating the question. For example, with `ask=how do I create an API token`, a goal like `automate deployments from our CI pipeline` lets GitBook tailor the answer to that use case.

The response will contain a direct answer to the question and relevant excerpts and sources from the documentation.

Use this mechanism when the answer is not explicitly present in the current page, you need clarification or additional context, or you want to retrieve related documentation sections.
