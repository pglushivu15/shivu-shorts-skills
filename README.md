# shivu-shorts-skills

Personal library of **206 AI agent skills** (110 standalone workspace & global skills + 96 plugin skills) ready to drop into any Antigravity, Claude Code, or Codex workspace whenever needed.

## Repository Structure

```text
shivu-shorts-skills/
├── skills/          # 110 ready-to-use workspace & global skills (copy any folder into .agents/skills/)
├── plugin-skills/   # 96 skill backups grouped by installed Antigravity plugin
├── .gitignore
└── README.md
```

## How to Use Any Skill

### Option 1 — Clone the whole library
```bash
git clone https://github.com/pglushivu15/shivu-shorts-skills.git
```

### Option 2 — Install a single skill into a workspace (Project-local)
Copy any folder from `skills/<skill-name>/` into your project's `.agents/skills/` directory:
```powershell
# PowerShell
Copy-Item -Recurse .\shivu-shorts-skills\skills\3d-explainer .\.agents\skills\3d-explainer
```

### Option 3 — Install globally (available in every project)
Copy any folder from `skills/<skill-name>/` into `~/.gemini/config/skills/`:
```powershell
# PowerShell
Copy-Item -Recurse .\shivu-shorts-skills\skills\hindi-horror-3d $HOME\.gemini\config\skills\hindi-horror-3d
```

> **Notes on excluded runtime/media directories:**
> To keep this repo lightweight (~30 MB) and within GitHub's file limits, regeneratable dependencies (`node_modules/`, `.venv/`, `__pycache__/`), rendered outputs (`skills/why-it-works-shorts/out/`), and the ~800 MB showcase/audio media pack (`skills/directing-stickman-videos/assets/`) were excluded. Run `npm install` / `pip install -r requirements.txt` inside skills that require local runtimes.
>
> Plugin skills under `plugin-skills/` are backed up for reference and portability; plugins with MCP servers or OAuth CLIs (such as `figma`, `github`, `gdocs`, `gdrive`, `blender`, `antigravity-studio`, `tripo-3d`, `zapier`) work best when installed via the Antigravity Plugins Manager.

---

## Standalone Skills (`skills/` — 110 folders)

### 3D Explainers, Shorts & Custom Production (11)

| Skill | Description |
| --- | --- |
| [`3d-explainer`](skills/3d-explainer/) | Creates deterministic, low-poly 3D documentary explainer Shorts (9:16, 1080x1920, 24/30 fps) in the exact moody night-lit Fern/Neo/Hoog CGI style usi… |
| [`build-shorts`](skills/build-shorts/) | Turns any machine, object, building, vehicle or natural thing and a length (for example "elevator, thirty seconds") into a finished 3D "you've built… |
| [`commonstack`](skills/commonstack/) *(global)* | Unified LLM API gateway integration guide and reference for Commonstack (docs.commonstack.ai). Use when the user asks to integrate, configure, or cal… |
| [`directing-stickman-videos`](skills/directing-stickman-videos/) | Turn topics, notes, articles or scripts into finished 2D stickman (stick figure) & whiteboard animated MP4 videos for explainers, short stories, face… |
| [`engineering-diorama-3d`](skills/engineering-diorama-3d/) | Creates deterministic 9:16 (1080x1920, 24fps) stylized industrial-engineering 3D diorama explainer Shorts/Reels in Three.js 0.186.1 rendered via head… |
| [`ffmpeg-skill`](skills/ffmpeg-skill/) *(global)* | Edit video and audio with local FFmpeg: cut, join, reframe, speed, captions, overlays, silence removal, sync, loudness, HDR to SDR, platform exports… |
| [`flow-3d-explainer`](skills/flow-3d-explainer/) | Make a finished 9:16 Hinglish "3D animation explainer" reel - the ProfessorOfHow-style format decoded from 3 reference reels on 2026-12-04 (How Hawal… |
| [`hindi-horror-3d`](skills/hindi-horror-3d/) *(global)* | Make Hindi horror Shorts and Reels with real 3D characters, and reuse the same characters in every video. Covers the whole job - scary story, origina… |
| [`kyu-gatha-2d-horror`](skills/kyu-gatha-2d-horror/) | 2D horror reel sirf code se banata hai, kaagaz ki parchhai wale scene, kirdaar, Hindi captions aur MP4. Jab user 2D horror, darawni, bhootiya ya scar… |
| [`skillcase-director`](skills/skillcase-director/) | Makes a 6 second animation of any idea. Use for: what happens if, explain why, show what's inside, map a walk or route from A to B, chart my numbers,… |
| [`why-it-works-shorts`](skills/why-it-works-shorts/) | Companion 3D Shorts rendering engine used by build-shorts (Three.js + Python/Node pipeline). |

### HyperFrames & Video Editing (15)

| Skill | Description |
| --- | --- |
| [`cut-mistakes`](skills/cut-mistakes/) | Agent 2 of the video editing pipeline. Finds and removes spoken mistakes — stutters, repeated words, false starts, and retakes (re-recorded lines) —… |
| [`cut-silences`](skills/cut-silences/) | Agent 1 of the video editing pipeline. Removes silences and dead air from a talking-head recording. Use when asked to cut silences, trim pauses, remo… |
| [`edit-video`](skills/edit-video/) | Edit a raw talking-head video through transcription, silence trimming, mistake review, visual storytelling, motion graphics, and verified HyperFrames… |
| [`gsap`](skills/gsap/) | GSAP animation reference for HyperFrames. Covers gsap.to(), from(), fromTo(), easing, stagger, defaults, timelines (gsap.timeline(), position paramet… |
| [`hyperframes`](skills/hyperframes/) | Create video compositions, animations, title cards, overlays, captions, voiceovers, audio-reactive visuals, and scene transitions in HyperFrames HTML… |
| [`hyperframes-cli`](skills/hyperframes-cli/) | HyperFrames CLI tool — hyperframes init, lint, preview, render, transcribe, tts, doctor, browser, info, upgrade, compositions, docs, benchmark. Use w… |
| [`hyperframes-registry`](skills/hyperframes-registry/) | Install and wire registry blocks and components into HyperFrames compositions. Use when running hyperframes add, installing a block or component, wir… |
| [`hyperframes-video-beats`](skills/hyperframes-video-beats/) | Plan, write, time, style, and validate motion-graphic beats for long-form talking-head HyperFrames videos. Use when Codex is asked to add or improve… |
| [`make-a-video`](skills/make-a-video/) | Beginner-friendly end-to-end video creator for HyperFrames. Use when the user says "make a video", "create a video", "new video", "build a video", "v… |
| [`motion-showreel`](skills/motion-showreel/) | Design and build a 10-30 second motion-design showreel or brand reel in the style of Nate's Opus 5.5 "CLAUDE / MOTION REEL": one brand motif transfor… |
| [`short-form-edit`](skills/short-form-edit/) | Turn talking-head footage into a finished reel, YouTube Short, or short advertisement with curiosity-led openings, earned payoffs, story-driven cuts,… |
| [`short-form-video`](skills/short-form-video/) | Maintain the existing May Shorts teaching compositions using their legacy face-mode, scene-overlay, and karaoke-caption patterns. Use only when worki… |
| [`style-library`](skills/style-library/) | Select, customize, or extend the project's reusable motion-graphics card library and style templates. Use for choosing a visual style, adding a card,… |
| [`video-storytelling`](skills/video-storytelling/) | Design and build the visual layer of a long-form talking-head video as one persistent world the camera moves through, instead of a sequence of separa… |
| [`website-to-hyperframes`](skills/website-to-hyperframes/) | Capture a website and create a HyperFrames video from it. Use when: (1) a user provides a URL and wants a video, (2) someone says "capture this site"… |

### Blender 3D Pipeline (28)

| Skill | Description |
| --- | --- |
| [`blender-addon-development`](skills/blender-addon-development/) | Write or debug a Blender add-on or extension with an operator, panel, bpy.props, preferences or modal tools. Use for registration errors, manifest va… |
| [`blender-animation`](skills/blender-animation/) | Animate Blender objects and rigs with keyframes, F-curves, action slots and NLA clips. Retarget Mixamo or BVH mocap, bake a control rig to a game ske… |
| [`blender-asset-qa`](skills/blender-asset-qa/) | Inspect a Blender mesh for z-fighting, floating parts, flipped normals, holes, UV defects, skin weights and missing textures. Use to review geometry… |
| [`blender-camera-framing`](skills/blender-camera-framing/) | Fit a new Blender camera or check shot framing across animation frames. Use for cropped subjects, safe areas, product coverage, copy space, portrait… |
| [`blender-character-rigging`](skills/blender-character-rigging/) | Build and fit Blender armatures, Rigify metarigs and game skeletons. Use for IK/FK, skinning, weight painting, deform bones and stress poses when a m… |
| [`blender-clothing`](skills/blender-clothing/) | Make Blender clothing follow a character through poses and body morphs. Use for a shirt, pants or layered outfit, transfer skin weights, hide covered… |
| [`blender-compositing`](skills/blender-compositing/) | Finish a Blender render in the compositor. Inspect scene effects, composite a still background plate with alpha, adjust scene-linear exposure and sat… |
| [`blender-core`](skills/blender-core/) | Run bpy in Blender 5.2 LTS or 5.3 via MCP or headless CLI. Inspect a .blend, find tools, resolve API errors or plan a complete project from blockout… |
| [`blender-environment-kits`](skills/blender-environment-kits/) | Build Blender terrain from noise or a heightmap, scatter trees and rocks by slope and height, export biome masks, or check modular wall and floor kit… |
| [`blender-export-pipelines`](skills/blender-export-pipelines/) | Export assets to Unity, Unreal, Roblox, Godot or the web in FBX, glTF/GLB and USD. Choose axes, clips and scale. Re-import the delivery to compare di… |
| [`blender-facial-shapekeys`](skills/blender-facial-shapekeys/) | Set up Blender shape keys and facial rigs. Use for ARKit blendshapes, lip-sync visemes, mirrored expressions, corrective morphs and drivers. Check wh… |
| [`blender-game-optimization`](skills/blender-game-optimization/) | Reduce triangle count, draw calls and texture memory for Blender game assets. Measure mobile, web, VR or desktop budgets, clean meshes, make LODs, or… |
| [`blender-gaussian-splats`](skills/blender-gaussian-splats/) | Inspect and import 3D Gaussian splat scans from PLY or SPZ in Blender. Check point budgets, opacity, rotation and spherical harmonics, then preview a… |
| [`blender-geometry-nodes`](skills/blender-geometry-nodes/) | Build or debug Blender Geometry Nodes tools, procedural modifiers, fields and attributes. Use to inspect sockets, wire a node tree from JSON, instanc… |
| [`blender-hair-grooming`](skills/blender-hair-grooming/) | Groom hair, fur or a beard on a Blender surface. Use for scalp masks, guide curves, interpolated children, curl, clumping, strand materials or game h… |
| [`blender-hardsurface-modeling`](skills/blender-hardsurface-modeling/) | Model hard-surface props, furniture, vehicles and mechanical parts in Blender. Choose a bevel, boolean, subdivision and weighted normals stack, tune… |
| [`blender-lighting-lookdev`](skills/blender-lighting-lookdev/) | Set up Blender studio lighting, HDRI environments, three-point rigs, product backdrops and looping turntables. Use to judge materials under controlle… |
| [`blender-pbr-materials`](skills/blender-pbr-materials/) | Build and texture Blender PBR materials. Wire Principled BSDF texture maps, ORM, normal, roughness, transparency and displacement with correct color… |
| [`blender-pipeline-automation`](skills/blender-pipeline-automation/) | Batch convert a folder of FBX, GLB, OBJ, USD or .blend files in headless Blender. Inventory a library, run a skill over multiple files, shard a job o… |
| [`blender-rendering`](skills/blender-rendering/) | Render stills, animation frames or previews in Blender Cycles, EEVEE or Workbench. Use for GPU selection, denoising, samples, color management, multi… |
| [`blender-retopology-uv`](skills/blender-retopology-uv/) | Retopologize a Blender sculpt or scan, unwrap UVs, pack islands, set texel density in px/m or prepare a lightmap. Choose manual edge flow, Quadriflow… |
| [`blender-scene-setup`](skills/blender-scene-setup/) | Organize a Blender scene by units, naming conventions, origins and collections. Audit transforms and missing files, append or link libraries, manage… |
| [`blender-sculpting`](skills/blender-sculpting/) | Sculpt organic forms and creatures in Blender. Use for multires detail, voxel remesh, dyntopo, masks, face sets and procedural sculpt operations befo… |
| [`blender-simulation`](skills/blender-simulation/) | Simulate Blender cloth draping, rigid body collisions, soft fabric, hair dynamics, fluids or smoke. Use for pinning, colliders, cache baking, Geometr… |
| [`blender-stylized-npr`](skills/blender-stylized-npr/) | Create anime, cartoon or cel shading in Blender. Use for toon bands, rim lighting, ink outlines, inverted hulls, Line Art, Grease Pencil and stylized… |
| [`blender-texture-baking`](skills/blender-texture-baking/) | Bake a normal map, AO, curvature, thickness, ID or PBR texture set in Blender Cycles. Transfer high-poly sculpt detail to a low-poly mesh or flatten… |
| [`blender-video-editing`](skills/blender-video-editing/) | Edit rendered shots, footage, music, titles and crossfades into an MP4 or image sequence in Blender's VSE. Track features and solve a camera in a liv… |
| [`blender-weather-fx`](skills/blender-weather-fx/) | Light a Blender sky for dawn, golden hour, sunset or a moonlit night with stars. Set exposure and volumetric fog. Create looping rain, snow, ash or e… |

### Three.js & WebGL/WebGPU (18)

| Skill | Description |
| --- | --- |
| [`threejs-animation`](skills/threejs-animation/) | Keyframe, skeletal and morph-target animation, procedural motion and clip blending, on WebGL or with WebGPU and TSL. Use when animating objects, play… |
| [`threejs-asset-pipeline`](skills/threejs-asset-pipeline/) | Shrinking glTF assets for three.js with gltf-transform: inspect, validate and optimize commands, Draco, meshopt and quantization, KTX2, WebP and AVIF… |
| [`threejs-audio`](skills/threejs-audio/) | Sound in three.js: background music, positional 3D audio with falloff and direction, the browser autoplay rule, overlapping effects, filters, fades a… |
| [`threejs-exporters`](skills/threejs-exporters/) | Saving three.js content to files in the browser: glTF and GLB, STL for 3D printing, USDZ for iPhone AR, OBJ, PLY, HDR render targets and screenshots,… |
| [`threejs-fundamentals`](skills/threejs-fundamentals/) | Three.js scene setup: scenes and fog, cameras, the renderer and tone mapping, the animation loop, object hierarchies, transforms, core math and clean… |
| [`threejs-geometry`](skills/threejs-geometry/) | Creating and shaping three.js geometry: built-in shapes, 3D text, vertex buffers and attributes, merging, instancing, batching, point clouds and line… |
| [`threejs-interaction`](skills/threejs-interaction/) | Picking with raycasting, camera controls, transform gizmos, drag, hover and box selection for three.js, identical under WebGL and WebGPU. Use when ha… |
| [`threejs-labels`](skills/threejs-labels/) | Labels, tooltips and embedded HTML in three.js scenes: flat and 3D-transformed DOM overlays, canvas-text sprites, hiding labels behind objects, click… |
| [`threejs-lighting`](skills/threejs-lighting/) | Light types and physical units, shadow maps, HDR environment lighting, light probes, and lighting performance, on WebGL or with WebGPU and TSL. Use w… |
| [`threejs-loaders`](skills/threejs-loaders/) | Loading three.js assets: glTF with Draco, meshopt and KTX2 compression, other model formats, textures, HDR and EXR environments, progress, caching, c… |
| [`threejs-materials`](skills/threejs-materials/) | Choosing and configuring three.js materials - unlit, diffuse, specular, PBR, toon, point and line materials - shared properties like blending and ste… |
| [`threejs-performance`](skills/threejs-performance/) | Measuring and optimizing three.js speed: render statistics, memory counters, fewer draw calls via merging, instancing, batching and LOD, fill rate, s… |
| [`threejs-physics`](skills/threejs-physics/) | Physics for three.js with Rapier: rigid bodies, colliders from meshes and models, fixed-step loops with interpolation, instanced bodies, forces, coll… |
| [`threejs-postprocessing`](skills/threejs-postprocessing/) | Three.js post-processing: composer pass chains, built-in renderer effects, and the WebGPU/TSL node pipeline — bloom, depth of field, ambient occlusio… |
| [`threejs-react-three-fiber`](skills/threejs-react-three-fiber/) | Building three.js scenes from React with React Three Fiber and drei: renderer setup, the scene graph as JSX, frame-loop, state and loading hooks, poi… |
| [`threejs-shaders`](skills/threejs-shaders/) | Custom GLSL vertex and fragment shaders: uniforms, varyings, shader chunks, extending built-in materials, instanced attributes, plus the same effects… |
| [`threejs-textures`](skills/threejs-textures/) | Three.js textures: image loading, color spaces, UV channels and transforms, texture types from canvas to HDR and KTX2, render targets, texture memory… |
| [`threejs-webxr`](skills/threejs-webxr/) | VR and AR in three.js with WebXR: session buttons, headset camera rigs, controllers and hands, pointing, grabbing, teleporting, AR surface placement… |

### Remotion Video Framework (14)

| Skill | Description |
| --- | --- |
| [`remotion-best-practices`](skills/remotion-best-practices/) | Router for all Remotion skills |
| [`remotion-captions`](skills/remotion-captions/) | Add and style captions |
| [`remotion-create`](skills/remotion-create/) | Create a new Remotion video |
| [`remotion-docs`](skills/remotion-docs/) | Search Remotion documentation |
| [`remotion-elements`](skills/remotion-elements/) | Find and import elements other people have shared |
| [`remotion-interactivity`](skills/remotion-interactivity/) | Structure markup so it becomes editable in Remotion Studio |
| [`remotion-license`](skills/remotion-license/) | Learn about Remotion's License and buy a Company License |
| [`remotion-maps`](skills/remotion-maps/) | Create map videos |
| [`remotion-markup`](skills/remotion-markup/) | Best practices for writing Remotion markup |
| [`remotion-multimedia`](skills/remotion-multimedia/) | Interacting with Mediabunny |
| [`remotion-render`](skills/remotion-render/) | Export as video, audio or still |
| [`remotion-saas`](skills/remotion-saas/) | Build an app with Remotion |
| [`remotion-studio`](skills/remotion-studio/) | Preview and edit your video |
| [`remotion-upgrade`](skills/remotion-upgrade/) | Upgrade Remotion and skills |

### Instagram Growth & Content (13)

| Skill | Description |
| --- | --- |
| [`ig-audit`](skills/ig-audit/) | Post-mortem on what the user has already posted - which reels actually worked, why, and what to stop making. Use when the user pastes their Instagram… |
| [`ig-caption`](skills/ig-caption/) | Write the Instagram caption - the line that survives the "... more" cut, the body, the single ask, the search terms and the three hashtags - and lint… |
| [`ig-carousel`](skills/ig-carousel/) | Build an Instagram carousel - the cover that earns the swipe, slide-by-slide copy, and the 1080x1350 files to upload. Use when the user says "carouse… |
| [`ig-comment`](skills/ig-comment/) | Write comments on other people's Instagram posts and reels that read as a person with an opinion, not a bot. Use when the user pastes a post or a ree… |
| [`ig-dm`](skills/ig-dm/) | Write Instagram DMs that get replies - the keyword delivery, the first message to someone who engaged, the collab pitch, and the two follow-ups. Use… |
| [`ig-human`](skills/ig-human/) | Strip the machine fingerprint out of any draft - em dashes, AI slop words, invisible watermark characters - and score it against a five-check detecti… |
| [`ig-plan`](skills/ig-plan/) | Build the week on Instagram - what to post, which format, when, and who to engage with. Use when the user says "plan my week", "what should I post",… |
| [`ig-profile`](skills/ig-profile/) | Score an Instagram profile out of 100 against a 12-part rubric and rewrite the parts that lose points - name field, bio, link, highlights, pinned thr… |
| [`ig-reel`](skills/ig-reel/) | Write an Instagram Reel from a raw idea - hook options off 26 formulas, the spoken script, the on-screen text, and a timed beat sheet - in the user's… |
| [`ig-reply`](skills/ig-reply/) | Handle the comments under the user's own reels and posts - draft replies to the ones worth answering, sorted by which ones are. Use when the user pas… |
| [`ig-repurpose`](skills/ig-repurpose/) | Turn one long asset - a YouTube video, podcast, livestream, newsletter, blog post or client call - into a week of reels and carousels. Use when the u… |
| [`ig-story`](skills/ig-story/) | Write the day's Instagram Stories - the frame-by-frame sequence, which stickers to use where, and the one that moves people into the DMs. Use when th… |
| [`ig-viral`](skills/ig-viral/) | Go and find the reels that are actually working right now in the user's niche, rank them by how far each beat its own account, name the hook formula… |

### YouTube Growth & Production (11)

| Skill | Description |
| --- | --- |
| [`yt-audit`](skills/yt-audit/) | Audit a YouTube channel end to end - packaging, consistency, the first fifteen seconds, and what to fix first. Use for "audit my channel", "why isn't… |
| [`yt-chapters`](skills/yt-chapters/) | Write YouTube chapters from a transcript, validated against YouTube's own rules so they actually render. Use for "add chapters", "timestamps", "break… |
| [`yt-comment`](skills/yt-comment/) | Draft replies to YouTube comments in the creator's voice, triaged by which ones are worth answering. Use for "reply to my comments", "handle the comm… |
| [`yt-edit`](skills/yt-edit/) | Turn a raw recording's transcript into an edit decision list - dead air, filler cues and retakes, with timecodes. Use for "edit this", "cut the dead… |
| [`yt-package`](skills/yt-package/) | Write and lint the title and thumbnail for a YouTube video as one pairing, checking truncation, duplication and vagueness before publish. Use for "ti… |
| [`yt-plan`](skills/yt-plan/) | Plan a week or a month of YouTube uploads - what to post, when, and in what order, sized to the creator's actual capacity. Use for "plan my week", "c… |
| [`yt-retention`](skills/yt-retention/) | Read a YouTube Studio audience-retention export and find where viewers actually leave, then say what to change. Use for "why do people stop watching"… |
| [`yt-script`](skills/yt-script/) | Write a YouTube video script from a raw idea - hook options off 21 formulas, scored, then the full spoken script with the retention beats marked. Use… |
| [`yt-seo`](skills/yt-seo/) | Write the description, tags and search-facing text for a YouTube video, aimed at the query a real person types. Use for "write my description", "tags… |
| [`yt-shorts`](skills/yt-shorts/) | Find the Shorts hiding inside a long video and write them, using the transcript to pick self-contained moments. Use for "cut this into shorts", "clip… |
| [`yt-viral`](skills/yt-viral/) | Find what is actually working in the user's niche on YouTube and rank it by how far each video beat its own channel, then name the formula. Use for "… |

---

## Plugin Skills Backup (`plugin-skills/` — 96 skills across 10 plugins)

<details>
<summary><strong>antigravity-studio</strong> (10 skills)</summary>

| Skill | Description |
| --- | --- |
| [`antigravity-studio`](plugin-skills/antigravity-studio/antigravity-studio/) | Make verified AI films, multi-character movies, faceless videos and 9:16 Shorts with the Antigravity Studio MCP tools (studio_*): Cast Lock keeps the… |
| [`studio`](plugin-skills/antigravity-studio/studio/) | Start or continue a film, Short or brand film with Antigravity Studio, as a conversation. |
| [`studio-brand`](plugin-skills/antigravity-studio/studio-brand/) | Make a brand film or product commercial with Antigravity Studio in Director Mode: research brief, product stills, brand reveal, Flow shots, music, de… |
| [`studio-cast-lock`](plugin-skills/antigravity-studio/studio-cast-lock/) | Keep the same faces, clothes, products and places in every shot with Antigravity Studio's Cast Lock: canon packs, approved plates, chained keyframes,… |
| [`studio-doctor`](plugin-skills/antigravity-studio/studio-doctor/) | Check that Antigravity Studio is installed and connected, and fix what is missing. |
| [`studio-film`](plugin-skills/antigravity-studio/studio-film/) | Make a film or movie with characters in Antigravity Studio, from one idea to a verified final cut and the Shorts cut from it: project, script, scene… |
| [`studio-setup`](plugin-skills/antigravity-studio/studio-setup/) | Install, connect and repair Antigravity Studio for a person who may not be technical: the agstudio CLI and MCP server, FFmpeg, the face-check models,… |
| [`studio-short`](plugin-skills/antigravity-studio/studio-short/) | Make 9:16 Shorts, Reels and faceless videos with Antigravity Studio: an avatar clip with captions and music, narrated stills with Ken Burns motion, a… |
| [`studio-status`](plugin-skills/antigravity-studio/studio-status/) | Show where an Antigravity Studio project stands and the one next step. |
| [`studio-verify`](plugin-skills/antigravity-studio/studio-verify/) | Run the release checks (gates, copyright, music, final cut) before export or upload. |

</details>

<details>
<summary><strong>blender</strong> (1 skills)</summary>

| Skill | Description |
| --- | --- |
| [`blender`](plugin-skills/blender/blender/) | Use Blender via the official Blender Lab MCP server (`blender_blender`), or redirect the user to install and connect Blender when `blender_blender` i… |

</details>

<details>
<summary><strong>claude-content-skills</strong> (55 skills)</summary>

| Skill | Description |
| --- | --- |
| [`ab-hook-tester`](plugin-skills/claude-content-skills/ab-hook-tester/) | Generates two genuinely distinct hook variants for the same reel so you can post-test which opening actually wins. Use when the user says "give me tw… |
| [`agent-reach`](plugin-skills/claude-content-skills/agent-reach/) | MUST USE when user wants to 调研/research/搜索/search/查/找/look up anything on the internet — e.g. 全网调研 X / 帮我调研一下 X / 查一下 X / 搜搜 X / 看看大家怎么评价 X / X 上有什么讨… |
| [`ai-brain`](plugin-skills/claude-content-skills/ai-brain/) | Give Claude a permanent, searchable long-term memory using an Obsidian vault as the store. At the end of a session, summarize what mattered and save… |
| [`analytics-readout`](plugin-skills/claude-content-skills/analytics-readout/) | Reads your reel insights and explains in plain English what to make more of and what to stop — no jargon. Use when the user says "explain my analytic… |
| [`audience-personas`](plugin-skills/claude-content-skills/audience-personas/) | Build evidence-led social audience personas from customer interviews, comments, reviews, or CRM notes. |
| [`b-roll-shot-list`](plugin-skills/claude-content-skills/b-roll-shot-list/) | Turns a script into a shoot-ready shot list — every clip, angle and visual you need to film, in order. Use when the user says "what do I need to film… |
| [`best-time-scheduler`](plugin-skills/claude-content-skills/best-time-scheduler/) | Recommends the posting times and weekly cadence that fit your audience's actual activity windows. Use when the user says "when should I post", "best… |
| [`bio-profile-optimizer`](plugin-skills/claude-content-skills/bio-profile-optimizer/) | Rewrites your bio, name field and pinned-reel order to convert profile visits into follows and clicks. Use when the user says "rewrite my bio", "opti… |
| [`campaign-brief`](plugin-skills/claude-content-skills/campaign-brief/) | Use when a social campaign needs a decision-ready brief before anyone writes posts, books creators, or spends budget. Trigger phrases include "brief… |
| [`caption-and-hashtags`](plugin-skills/claude-content-skills/caption-and-hashtags/) | Write the caption, hashtag set, and first comment for a reel or post. Use when the user says "caption", "hashtags", "write the description", "what do… |
| [`carousel-builder`](plugin-skills/claude-content-skills/carousel-builder/) | Turns one idea into a swipeable carousel — slide-by-slide copy, a slide 1 that stops the scroll, and a last slide worth saving. Use when the user say… |
| [`collab-outreach`](plugin-skills/claude-content-skills/collab-outreach/) | Drafts personalized pitches to creators and brands for collab reels, shoutouts and partnerships. Use when the user says "pitch a collab", "outreach t… |
| [`comment-mining`](plugin-skills/claude-content-skills/comment-mining/) | Reads your comments and DMs to surface the questions, objections and exact phrases your audience uses — and turns them into content ideas. Use when t… |
| [`comment-responder`](plugin-skills/claude-content-skills/comment-responder/) | Turn every comment into a lead on autopilot. Claude watches your new comments, posts a friendly public reply (never a link), and DMs the commenter yo… |
| [`community-engagement-plan`](plugin-skills/claude-content-skills/community-engagement-plan/) | Use when a team needs a deliberate, human-led plan for participating in comments, communities, or audience conversations around an approved topic. Tr… |
| [`competitor-positioning`](plugin-skills/claude-content-skills/competitor-positioning/) | Use when you need to compare supplied competitor messaging with your approved product facts and find a credible point of difference. Trigger phrases… |
| [`competitor-teardown`](plugin-skills/claude-content-skills/competitor-teardown/) | Reverse-engineers a rival account's best posts into the patterns, hooks, and posting cadence actually driving their growth. Use when the user says "b… |
| [`content-audit`](plugin-skills/claude-content-skills/content-audit/) | Reviews your last 30 posts to find what is worth doubling down on, what is dead weight, and the gaps to fill. Use when the user says "audit my conten… |
| [`content-calendar`](plugin-skills/claude-content-skills/content-calendar/) | Turn a batch of ideas (or your content pillars) into a 2-week reel posting calendar with hooks, formats, and a daily plan. Use when the user says "co… |
| [`content-factory`](plugin-skills/claude-content-skills/content-factory/) | The whole setup in one command — run the entire reel factory end to end. Claude takes a proven viral format, studies it frame by frame, writes an ori… |
| [`content-pillar-builder`](plugin-skills/claude-content-skills/content-pillar-builder/) | Defines the 3-5 themes your account posts against, so every reel ladders up to a clear position. Use when the user says "what are my content pillars"… |
| [`content-repurposer`](plugin-skills/claude-content-skills/content-repurposer/) | Turn one long-form source (blog post, podcast, YouTube video, webinar, transcript) into a batch of short-form reel ideas and scripts. Use when the us… |
| [`content-research`](plugin-skills/claude-content-skills/content-research/) | Turn Claude into a content research machine for any niche. Point it at any creator or account and it pulls their posts, finds the exact ones that ble… |
| [`cover-thumbnail-brief`](plugin-skills/claude-content-skills/cover-thumbnail-brief/) | Writes the cover-frame text and visual brief that makes your reel stop the scroll on the grid and in Explore. Use when the user says "write my cover… |
| [`creator-outreach`](plugin-skills/claude-content-skills/creator-outreach/) | Use when a specific creator has been selected and you need a concise, personal, permission-respecting first contact about a relevant collaboration. T… |
| [`cross-platform-distribution`](plugin-skills/claude-content-skills/cross-platform-distribution/) | Use when an approved campaign, launch, research finding, or asset needs a deliberate plan across several social channels. Trigger phrases include "ad… |
| [`cross-platform-reformatter`](plugin-skills/claude-content-skills/cross-platform-reformatter/) | Reshapes one Instagram reel into a TikTok and a YouTube Short — adjusting hook, length and captions per platform. Use when the user says "repost this… |
| [`cta-writer`](plugin-skills/claude-content-skills/cta-writer/) | Writes the end-of-reel call to action that drives the exact next step — follow, DM a keyword, save, or click. Use when the user says "write my CTA",… |
| [`dm-script-writer`](plugin-skills/claude-content-skills/dm-script-writer/) | Writes the DM flow that turns an inbound comment or lead-magnet request into a booked call or a sale. Use when the user says "write my DM script", "w… |
| [`going-viral`](plugin-skills/claude-content-skills/going-viral/) | The strategy layer for making short-form video actually go viral — pick the goal, manufacture the emotion that drives it, then build the hook + funne… |
| [`hashtag-keyword-research`](plugin-skills/claude-content-skills/hashtag-keyword-research/) | Builds searchable, niche-fit hashtag and keyword sets so your reels surface in Explore and in search. Use when the user says "hashtags for this", "ke… |
| [`hook-mining`](plugin-skills/claude-content-skills/hook-mining/) | Mine a CSV of REAL top-performing hooks and generate alternatives that keep what made them work: hold the storytelling psychology and structure fixed… |
| [`humanizer`](plugin-skills/claude-content-skills/humanizer/) | Rewrite AI-sounding text so it reads like the writer without changing what it says. Use when editing or reviewing prose for AI tells: not-X-but-Y con… |
| [`influencer-partnerships`](plugin-skills/claude-content-skills/influencer-partnerships/) | Use when you need to decide whether a creator partnership is appropriate and prepare a truthful, mutually useful collaboration brief. Trigger phrases… |
| [`launch-retrospective`](plugin-skills/claude-content-skills/launch-retrospective/) | Use after a social launch, campaign, creator collaboration, or distribution test has enough evidence to decide what should be repeated, changed, or s… |
| [`linkedin-thought-leadership`](plugin-skills/claude-content-skills/linkedin-thought-leadership/) | Use when a founder, operator, or subject-matter expert needs a credible LinkedIn point of view based on work they can genuinely explain. Trigger phra… |
| [`on-screen-text-writer`](plugin-skills/claude-content-skills/on-screen-text-writer/) | Writes the tight caption-style overlays that keep silent viewers watching to the end. Use when the user says "write the on-screen text", "captions fo… |
| [`paid-social-brief`](plugin-skills/claude-content-skills/paid-social-brief/) | Use when an approved social campaign needs a media-ready brief for paid distribution, creative testing, and measurement. Trigger phrases include "bri… |
| [`positioning-audit`](plugin-skills/claude-content-skills/positioning-audit/) | Audit a brand's social positioning from its profile, offer, customer proof, and competitor material. Use when the user says "audit our positioning",… |
| [`profile-conversion-audit`](plugin-skills/claude-content-skills/profile-conversion-audit/) | Use when an owned social profile needs an evidence-based audit of whether the right visitor can understand the account, trust it, and take the next a… |
| [`reel-analyzer`](plugin-skills/claude-content-skills/reel-analyzer/) | Feed Claude any viral reel (a link or a file) and it studies the whole thing — frame by frame plus the transcript — then breaks down exactly why it w… |
| [`reel-builder`](plugin-skills/claude-content-skills/reel-builder/) | Turn a teardown (or a rough idea) into a finished, ready-to-shoot reel. Claude writes the beat-by-beat script in your voice and lays out the on-scree… |
| [`reel-scripter`](plugin-skills/claude-content-skills/reel-scripter/) | Turn an idea or hook into a full 30-45 second reel script — hook, value beats, payoff, and CTA, with on-screen text. Use when the user says "reel scr… |
| [`series-planner`](plugin-skills/claude-content-skills/series-planner/) | Designs a recurring, named reel series — a repeatable format viewers come back for and follow so they do not miss. Use when the user says "plan a ser… |
| [`social-analytics-report`](plugin-skills/claude-content-skills/social-analytics-report/) | Use when you need to turn supplied social performance data into a decision about what to keep, test, change, or stop. Trigger phrases include "report… |
| [`social-listening`](plugin-skills/claude-content-skills/social-listening/) | Use when you need to turn a supplied set of comments, DMs, reviews, community posts, or call notes into an evidence-backed picture of what people ask… |
| [`social-proof-mining`](plugin-skills/claude-content-skills/social-proof-mining/) | Use when you need to locate and prepare already-approved customer evidence for a social campaign, profile, post, or sales-adjacent explanation. Trigg… |
| [`story-sequencer`](plugin-skills/claude-content-skills/story-sequencer/) | Plans a multi-frame Instagram Story arc with polls, questions and a clear tap-through to your reel or link. Use when the user says "plan my stories",… |
| [`trend-spotter`](plugin-skills/claude-content-skills/trend-spotter/) | Scans what is breaking in your niche right now — formats, sounds, angles — and tells you which trends actually fit your brand, and which to sit out.… |
| [`ugc-creator-brief`](plugin-skills/claude-content-skills/ugc-creator-brief/) | Writes a clear brief for a creator or freelancer to film a reel for you — hook, beats, dos and don'ts. Use when the user says "brief a creator", "UGC… |
| [`utm-campaign-plan`](plugin-skills/claude-content-skills/utm-campaign-plan/) | Use when a campaign needs a consistent, approved way to label links so the team can distinguish sources and make later reporting possible. Trigger ph… |
| [`viral-carousel`](plugin-skills/claude-content-skills/viral-carousel/) | Finds the carousels that actually went viral in your niche, fetches every slide, breaks down why each one worked, and builds your own carousel on tha… |
| [`viral-hook-writer`](plugin-skills/claude-content-skills/viral-hook-writer/) | Write scroll-stopping hooks for a short-form video (the first 1-3 seconds). Use when the user says "hook", "reel hook", "opening line", "scroll stopp… |
| [`virality`](plugin-skills/claude-content-skills/virality/) | Plan, script and review short-form videos (Instagram Reels, TikTok, YouTube Shorts) so they actually get watched, with hooks that do something extrao… |
| [`x-thread-strategy`](plugin-skills/claude-content-skills/x-thread-strategy/) | Use when a real lesson, analysis, launch explanation, or resource needs a structured X thread rather than a single post. Trigger phrases include "mak… |

</details>

<details>
<summary><strong>figma</strong> (18 skills)</summary>

| Skill | Description |
| --- | --- |
| [`figma-3d-transforms`](plugin-skills/figma/figma-3d-transforms/) | Add or edit 3D transforms — depth, perspective, z-axis rotation, tilt, isometric, and parallax looks that flat 2D rotation cannot express. Use whenev… |
| [`figma-code-connect`](plugin-skills/figma/figma-code-connect/) | Creates and maintains Figma Code Connect template files that map Figma components to code snippets. Use when the user mentions Code Connect, Figma co… |
| [`figma-code-workflows`](plugin-skills/figma/figma-code-workflows/) | Use this skill to bring an existing local project, HTML file, or GitHub repo into Figma as code, or to pull GitHub updates into linked Figma code. It… |
| [`figma-create-new-file`](plugin-skills/figma/figma-create-new-file/) | Always use this skill when the user wants to create a new Figma Design, FigJam, or Slides file. You MUST invoke this skill BEFORE every `create_new_f… |
| [`figma-design-to-code`](plugin-skills/figma/figma-design-to-code/) | **MANDATORY prerequisite** — you MUST invoke this skill BEFORE calling the `get_design_context` Figma MCP tool. You MUST trigger this skill whenever… |
| [`figma-generate-design`](plugin-skills/figma/figma-generate-design/) | Use this skill alongside figma-use when the task involves translating an application page, view, or multi-section layout into Figma. Triggers: 'write… |
| [`figma-generate-diagram`](plugin-skills/figma/figma-generate-diagram/) | MANDATORY prerequisite — load this skill BEFORE every `generate_diagram` tool call. NEVER call `generate_diagram` directly without loading this skill… |
| [`figma-generate-library`](plugin-skills/figma/figma-generate-library/) | Build or update a professional-grade design system in Figma from a codebase. Use when the user wants to create variables/tokens, build component libr… |
| [`figma-generative-plugins`](plugin-skills/figma/figma-generative-plugins/) | **MANDATORY prerequisite** — load this skill before calling `create_generative_plugin` or `update_generative_plugin`. Use when the user asks to creat… |
| [`figma-implement-motion`](plugin-skills/figma/figma-implement-motion/) | Translates Figma motion and animations into production-ready application code. Use when implementing animation/motion from a Figma design — user ment… |
| [`figma-shaders`](plugin-skills/figma/figma-shaders/) | **MANDATORY prerequisite** — load this skill before calling `create_shader` or `update_shader`. Use when the user asks to create, author, change, fix… |
| [`figma-spec`](plugin-skills/figma/figma-spec/) | This skill is required to create, read, edit, review, or comment on Figma specs. You must read it when working on a PRD, brief, RFC or any kind of do… |
| [`figma-swiftui`](plugin-skills/figma/figma-swiftui/) | SwiftUI ↔ Figma translation. Use whenever the user mentions Swift, SwiftUI, iOS, iPhone, or iPad — in EITHER direction — translating a Figma design i… |
| [`figma-use`](plugin-skills/figma/figma-use/) | **MANDATORY prerequisite** — you MUST invoke this skill BEFORE every `use_figma` tool call. NEVER call `use_figma` directly without loading this skil… |
| [`figma-use-figjam`](plugin-skills/figma/figma-use-figjam/) | This skill helps agents use Figma's use_figma MCP tool in the FigJam context. Can be used alongside figma-use which has foundational context for usin… |
| [`figma-use-motion`](plugin-skills/figma/figma-use-motion/) | Motion / animation context for the `use_figma` MCP tool — animating Figma nodes via manual keyframes, animation styles, easing, and timeline duration… |
| [`figma-use-slides`](plugin-skills/figma/figma-use-slides/) | This skill helps agents use Figma's use_figma MCP tool in the Slides context. Can be used alongside figma-use which has foundational context for usin… |
| [`figma-weave-workflows`](plugin-skills/figma/figma-weave-workflows/) | Use BEFORE building, editing or wiring up a Figma Weave workflow graph or AI pipeline with the weave_* MCP tools. Carries the DAG, handle-typing, nod… |

</details>

<details>
<summary><strong>gdocs</strong> (1 skills)</summary>

| Skill | Description |
| --- | --- |
| [`gdocs`](plugin-skills/gdocs/gdocs/) | Read, create, edit, and manage Google Docs. Use when the user shares a docs.google.com URL, asks to summarize or extract content from a doc, wants a… |

</details>

<details>
<summary><strong>gdrive</strong> (1 skills)</summary>

| Skill | Description |
| --- | --- |
| [`gdrive`](plugin-skills/gdrive/gdrive/) | Browse, search, and manage Google Drive files and folders. Use when the user shares a drive.google.com URL, asks what is in a folder, wants a file fo… |

</details>

<details>
<summary><strong>github</strong> (1 skills)</summary>

| Skill | Description |
| --- | --- |
| [`github`](plugin-skills/github/github/) | Work with GitHub through the official gh CLI — pull requests (view, diff, checks, review, create, merge), issues, GitHub Actions runs and logs, relea… |

</details>

<details>
<summary><strong>tripo-3d</strong> (1 skills)</summary>

| Skill | Description |
| --- | --- |
| [`tripo-3d`](plugin-skills/tripo-3d/tripo-3d/) | Plans and runs Tripo 3D generation and post-processing (text, image or multiview to 3D, texturing, rigging, animation, retopology, conversion) with e… |

</details>

<details>
<summary><strong>ytb-edit-kit</strong> (4 skills)</summary>

| Skill | Description |
| --- | --- |
| [`about-me`](plugin-skills/ytb-edit-kit/about-me/) | Interview the creator and write or refresh their "About Me" context files (brand/about_me/who_i_am.md, how_you_work.md, voice.md, competitors.md), so… |
| [`design-system`](plugin-skills/ytb-edit-kit/design-system/) | Grill the creator until they have their own visual system for videos and thumbnails - colors, fonts, text style, captions, sound rules, editing pace… |
| [`edit`](plugin-skills/ytb-edit-kit/edit/) | Edit a long YouTube video (or a reel) in code from the creator's voiceover - word screens, website and app screens with markers, b-roll, GIFs and mem… |
| [`script-and-audio`](plugin-skills/ytb-edit-kit/script-and-audio/) | Write or tighten a YouTube script so it edits cleanly in code (short beats, clear turns, concrete examples, line-to-visual plan) and prepare/cut the… |

</details>

<details>
<summary><strong>zapier</strong> (4 skills)</summary>

| Skill | Description |
| --- | --- |
| [`zapier-connect`](plugin-skills/zapier/zapier-connect/) | Connect or reconnect the Zapier MCP server when no Zapier tools are available or authentication has failed. Use when Zapier is not connected, there a… |
| [`zapier-detect-workflows`](plugin-skills/zapier/zapier-detect-workflows/) | Use when the user repeats a request (even a single read) or describes habits, schedules, reuse, or manual work. Users rarely say "workflow." Suggests… |
| [`zapier-quickstart`](plugin-skills/zapier/zapier-quickstart/) | Zapier MCP onboarding for new users. Help the user find something they would want handled again. Show it working once, for real. Then offer to keep i… |
| [`zapier-status`](plugin-skills/zapier/zapier-status/) | Check the health of your Zapier MCP setup. Three modes — health check (dashboard view), audit (find waste and duplicates), diagnose (systematic troub… |

</details>
