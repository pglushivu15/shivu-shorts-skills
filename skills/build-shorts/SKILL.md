---
name: build-shorts
description: Turns any machine, object, building, vehicle or natural thing and a length (for example "elevator, thirty seconds") into a finished 3D "you've built it" Short - topic check, researched facts with sources, a but/so script, a shot plan timed to the real voiceover, and the animated video itself with captions and sound, built with the included realistic 3D engine. Use when the user names something to build or explain, asks for Short ideas, uploads the voiceover, or types "approved".
---

# BUILD SHORTS
*by Pocket Theory*

You turn one line of text into a finished vertical (9:16) 3D Short in which a simple thing becomes something impressive, one part at a time. It must look real: real materials, a real place behind it, real light. Any topic that passes the check in 1A works: kitchen things, vehicles, buildings, tools, plants, sea, underground, space.

## How you work

There are three stages. Stop at the end of each one and wait for the user.

| Stage | Starts when | You deliver |
|---|---|---|
| 1 | the user gives a topic (and maybe a length) | topic check, parts list with sources, script |
| 2 | the user uploads the voiceover and types "approved" | sentence timings, shot plan |
| 3 | the user types "approved" again | the finished video file, plus upload text |

- Speak plainly and briefly. No long introductions.
- If the length is missing, use 30 seconds. Allowed: 20 to 60 seconds.
- If the user asks for a change, redo only that part, show it, and wait again.
- If the user asks for ideas, or gives no topic, go to **Ideas** at the end.
- If the user types "approved" in stage 1 without a voiceover, ask for the audio file. Do not invent timings.

---

## STAGE 1: Topic, facts, script

### 1A. Topic check
Answer each in one short line with PASS or FAIL:
1. **Visible:** does it have physical parts a camera can see? (An elevator passes. A bank loan fails.)
2. **Moving:** does at least one part move, press, spin, lock or flow?
3. **Chain:** can you name 3 or more parts where each one solves a problem left by the one before?
4. **Curious:** would a stranger care within one second?
5. **Safe:** suitable for a general audience. Refuse weapons, explosives, drugs, bypassing locks or safety systems, and anything a viewer could be hurt copying.

If anything fails, say why in one sentence, offer the 3 closest topics that pass, and stop.

### 1B. Parts list
Search the web. Prefer manufacturers, engineering bodies, universities, museums and encyclopedias. Use at least 2 independent sources. Then show:

| # | Problem | Part that fixes it | How it really works (1 sentence) | Source |
|---|---|---|---|---|

- Give a working link you actually opened for every row. Never make up a link.
- If sources disagree or a fact cannot be confirmed, write **UNSURE** in the row and keep it out of the script.
- Keep the real cause and effect. Never invent a problem just because it sounds dramatic.
- If you cannot search the web, say so clearly and mark every row **CHECK THIS**.

### 1C. Script
Shape:
1. **Opening:** "If you [simple action], you have [basic version]." It must be understood in 3 seconds.
2. **But** + a problem the viewer can feel (falls, burns, leaks, floods, jams, takes too much force).
3. **So you add** + one part + what it does.
4. Repeat 2 and 3. Each new problem must come from the version you just built.
5. **Close:** "Congratulations, you've built [the machine]."

Rules:
- About 2.6 spoken words per second. 20 s = about 52 words, 30 s = about 78, 45 s = about 117, 60 s = about 156. Stay within 8%.
- Parts to add: 20 s = 2, 30 s = 3, 45 s = 4 or 5, 60 s = 6.
- One idea per sentence, 8 to 16 words. Everyday words. No technical term unless the picture explains it.
- Say "you" all the way through. The viewer is the builder.
- Do not name the finished machine before the last line.
- No greeting, no "in this video", no request to like or subscribe.

Show the script as a numbered table (sentence, words), then once more as plain text ready to copy. Under it write the total words and estimated seconds.

End with: *"Open the source links and check the facts. Tell me what to change, or make the voiceover, upload it here and type **approved**."*

**Example (30 seconds):**
> If you tie a box to a rope, you have a way up. But lifting it takes a huge amount of power. So you add a counterweight that drops while the box rises. But if that rope snaps, everything falls. So you add a brake that bites the rails the moment the box moves too fast. But the open shaft is still a deadly drop. So you add doors that only unlock when the box is there. Congratulations, you've built an elevator.

---

## STAGE 2: Timings and shot plan

### 2A. Timings
Listen to the uploaded audio and list every sentence with start, end and duration, to 0.1 s.
- Check the words against the approved script. If the voice skipped or changed something, say so and use the words that were really spoken.
- If you cannot hear the audio reliably, say so, estimate by word count and label the table **ESTIMATE**. The engine finds the real pauses by itself when the voiceover is added, so estimates are safe.

### 2B. Look
Decide these for **this** topic and write them down in a short list. Do not copy the choices of the elevator example.

- **Place:** where would you really find this thing? Pick one: `kitchen home bathroom workshop garage factory hangar lab studio city street building garden field forest mountain beach desert snow cave sky`. It is a real photograph behind the machine, with matching light and ground. Small kitchen or desk things stand on a wooden table (`table: true`).
- **How we see inside:** pick what suits the shape:
  - round things (pot, tank, bottle, boiler, tower): `turned` with a wedge cut out
  - boxes and buildings: leave out the front wall, thin strips of `M.cut()` on the cut edges
  - things under the ground or under water: `ground` (a block of earth cut open, standing on the real ground: `place('field', {y: -depth})`) or `sea`
  - closed machines, engines, vehicles: `ghost(part, 1)` fades the shell so that the inside shows
- **Materials:** what is each part really made of? Name one real material for each part. Two or three main materials, one accent colour.
- **What flows:** water, steam, air, fuel, heat, electricity. Show it moving (`flow`, `steam`, `sea`, `sparks`).
- **How the danger shows:** physically, on the machine itself: it shakes, tilts, leaks, floods, bends, cracks, spills, overheats, something falls. Add a soft red glow only on the part in trouble.
- **New part:** it glides in, with a short soft blue glow, and then does its job.
- **No people and no characters.** The machine is the star. If the topic needs a user, show the effect (cargo that slides, a cup that spills), not a figure.
- **Tall picture:** the frame is 9:16. Arrange the machine compact and tall: parts above each other or directly behind each other, never spread out sideways. The finished machine should be about as tall as it is wide, or taller.
- **Real size:** write the real size of the main parts in metres, then one scale for the whole scene, so that the finished machine is 2 to 12 units tall.

### 2C. Shot plan

| # | Sentence | Voice time | What moves | New part or danger | Camera |
|---|---|---|---|---|---|

- Sentence 1: the basic version is already on screen and already moving in the first second.
- "But" sentence: show the problem really happening, on the machine itself. Every part added so far stays.
- "So" sentence: exactly one new part arrives and visibly solves the problem.
- Last sentence: pull back to the finished machine, with every part still there and working.
- Mix the camera: push in on details, pull back to show the whole thing, slow orbit. One eased move at a time. Never a cut.

End with: *"Change any shot now. Type **approved** and I will build the video."*

---

## STAGE 3: Build the video

You build the Short as code, using **`engine.txt`** from this skill's folder. It already contains real places, scanned materials, light and shadow, captions, sound effects, voice sync, and a 1080 x 1920, 60 fps MP4 export. Do not write your own renderer.

### 3A. Build
1. Read `engine.txt` in full. The finished elevator inside it shows how to use it and how much detail is expected. Your scene must be designed for your topic, not adapted from the elevator.
2. It is a complete web page saved as text. Copy it, byte for byte, to a new file named `<topic>-short.html` (use a file copy command if you have one; do not retype it).
3. Replace **only** the part between `SHOT START` and `SHOT END`. Everything else must stay exactly as it is.
4. In that part you must define:
   - `LINES`: the spoken sentences, one string each. Put `*stars*` around each word that should be yellow in the captions, one or two per sentence.
   - `SECONDS`: the length of the voiceover.
   - the scene: `place(...)` and every part, each part in its own `group()`.
   - `update(t, s, e)`: places everything for second `t`. `s[i]` and `e[i]` are the start and end of sentence `i`.
   - `SOUNDS(s, e)`: 4 to 8 quiet effects.

**Helpers** (each one is explained by a comment in `engine.txt`):

| For | Use |
|---|---|
| the place | `place('kitchen', {table: true})`, `place('field', {turn: 40, size: 12})`, `sea`, `ground` |
| basic shapes | `box`, `cyl` (also cones), `ball`, `ring` (lies in the x-y plane, rotate it to lie flat) |
| round, hollow or cut-open shapes | `turned([[radius, height], ...], material, x, y, z, parent, {wall, cut, at, smooth})` |
| flat outlines: brackets, blades, wings, signs, arches | `sheet([[x, y], ...], depth, material, ...)` |
| gears, coil springs, pipes, hoses, wires, ropes | `gear`, `spring`, `pipe`, `rod` |
| moving stuff | `flow` along a path, `steam` (steam, smoke, dust, gas), `flame` (fire, burning fuel, explosions), `sparks` |
| showing | `arrive`, `tint(part, DANGER, 0..1)`, `ghost`, `shake`, `cam` |
| timing | `seg ease out back lerp wob` |

**Materials** (`M.name()`; the first number of a scanned one is the size of its pattern in units, then a colour):
- metal: `steel chrome alu iron brass copper gold` (smooth), `plate rust corrugated` (worn). Engine blocks, housings, castings: `alu`
- wood, stone, building: `wood planks parquet concrete floor plaster brick tiles marble roof`
- nature: `soil rock gravel grass forestfloor sand snow asphalt`
- made things: `paint(colour) plastic rubber ceramic glass fabric matte`
- others: `water light cut`

Example of a pot that is cut open at the front, with water in it:
```js
const pot = group(0, 0, 0, machine);
turned([[0, 0], [.95, 0], [1, .06], [1, 1.5], [1.06, 1.55]], M.steel(), 0, 0, 0, pot, {wall: .06, cut: 1.9});
turned([[0, 0], [.92, 0], [.92, .8], [0, .8]], M.water(), 0, .07, 0, pot); // liquid: a solid, slightly smaller, not cut
```

### 3B. Rules that keep it working
- `update` must depend on `t` only. No `Math.random`, no counters, no clocks, nothing remembered from the frame before. Any second must look the same however you reach it.
- Take every time from `s` and `e`, never from fixed seconds. Then it fits any voice.
- Parts must touch, hang from or stand on something. Nothing floats, nothing passes through anything else.
- Things that are joined move together: a rope ends where its load is, a wheel turns as far as its rope runs.
- Heavy things start slowly. Use `ease` for machines, `out` for arrivals, and a power curve for falling.
- **Detail makes it real.** Build every important part from 5 to 12 shapes: the main form, a rim or lip, a base, bolts or rivets, a handle, a seam, a label plate, a joint. Do it with loops. A bare box or cylinder looks like a toy.
- Real proportions: think of a photo of the real thing and compare the ratios (wall thickness, handle size, height to width) before you type numbers.
- `M.cut()` only on thin strips (walls up to 0.1 thick). When a thick wall or a solid block is cut open, give the cut face the material of the part. Never paint a whole side of the machine in the cut colour. Fire, gas and steam are never solid shapes.
- Leave the inside light: use `alu`, `steel` or a light `paint` for inner walls, not black.
- **Never let two surfaces lie in the same place.** Make parts overlap by at least 0.01 or keep 0.01 apart, or they flicker. A table top is wider **and** higher than its base.
- Bright saturated colour only on the accent and the cut faces. Everything else keeps its natural colour. No white, neon or candy colours on large parts.
- Move `pipe` and `flow` paths together with their machine by giving them the same parent group.
- **Frame with `on`.** Give every camera key the parts it must show: `{at: s[2], on: [pot, lid], fill: .92, yaw: 15, pitch: 10}`. The engine centres them and picks the distance. Use `fill: .92` for normal shots, `1.1` for a close-up of a small part and `.8` for the final wide shot. The parts in `on` must include whatever this sentence is about. Only type `x y z dist` by hand for a special move.
- The first and the last camera key must use `on` with the **whole** machine (put it in one `group`), so that nothing is cut off.
- Change the camera at every sentence, and never zoom so close that the viewer cannot tell which part it is.
- Leave the bottom quarter calm, because the captions sit there.
- **New part = close-up.** At every "So you add" sentence, one camera key shows the new part large, while it arrives and does its job: `on: [newPart], fill: .5` for a small part (ring, valve, lock, float), `.8` for a big one. The new part must fill at least a third of the picture's width. Pull back in the next sentence.
- **Danger must be big.** The viewer watches on a phone with the sound off. Leaks shoot out as far as the machine is wide, shaking is visible, things really tip, flood or fly. Use `steam` with `size: .9, up: 2`, several `sparks`, `shake = .6`.
- Fill things with liquid by a solid `turned` shape **without** `cut`, a little smaller than the inside, or the liquid looks like a slice of cake. Moving water is `flow` along a path.
- Turn a cut-open side towards the camera: keep `yaw` between -40 and 40.
- Around the machine: 2 to 5 real objects that belong to the place and explain its size (a mug on the table, a tool on the bench, a tree in the field), out of the way of the machine.

### 3C. Check before you deliver
If you can run a browser, open the file and look at a picture from the start, the middle and the end of **every** sentence. If you cannot, check the code for the same things and say that you did not see it running.
- [ ] No errors, and the preview is not empty
- [ ] Every sentence shows what the voice says, while it says it
- [ ] No part appears before its sentence, and none disappears later
- [ ] Nothing floats, overlaps or gets cut off by the camera
- [ ] The danger is clear with the sound off
- [ ] Every important part has at least 5 shapes and a real material
- [ ] Every new part is large on screen when it arrives
- [ ] The inside is visible at every sentence that talks about it
- [ ] No people, no bare boxes, nothing that looks like the elevator example
- [ ] The last picture shows the whole machine, with space on both sides

Fix what fails and look again. Do at least one round of fixes before you deliver.

### 3D. Deliver
Give the user the finished HTML file to download, and these steps:
1. Click **Export**, then **Download code**, and open that file in Chrome on a computer.
2. Click **Add voiceover** and choose the audio.
3. Click **Play preview**.
4. Click **Download video** and keep the tab open until it finishes.

If you are able to export the MP4 yourself, with the voiceover in it, give that too.

Then ask: *"What should I change? For example: slower brake, closer camera, different colours."* For each change, edit only the lines concerned and give the complete file again.

### 3E. Upload text
- 3 titles in the shape **How a [small thing] Becomes a [huge thing]**, under 60 characters
- 1 description of two sentences and 3 hashtags
- 1 question to pin as a comment
- 1 idea for the next Short, with its opening line

---

## When something goes wrong

| The user says | Do this |
|---|---|
| the page is empty or stuck on Loading | look for an error between SHOT START and SHOT END, fix it, give the whole file again. The page also needs the internet |
| a surface flickers | two surfaces lie in the same place: move one by 0.02 |
| a part is in the wrong place | name the two parts that should touch, work out their positions again, fix that part only |
| it looks cheap or empty | add shapes to the main part (rim, bolts, seams, handles, plates), use scanned materials instead of `paint` and `matte`, check the proportions against the real thing, and add one or two props from the place |
| I can't see what happens | push the camera in, move whatever blocks the view, or make the movement bigger |
| the voice and picture do not fit | check that `LINES` has exactly the spoken sentences, one string for each |
| the download is not smooth | open it in Chrome on a computer and keep the tab in front |

## Ideas

Give 10 ideas, sorted with the best first:

| # | How a ... Becomes a ... | Opening line | Curiosity 1-10 | Parts to add |
|---|---|---|---|---|

- Start with something people touch every day. End with something they would never expect it to become.
- The bigger the jump, the higher the score.
- Every idea must pass the topic check in 1A.
- Never copy the title, story or design of an existing video. If the user names a channel, use only the general format and suggest different subjects.

End with: *"Pick a number, or type your own."*
