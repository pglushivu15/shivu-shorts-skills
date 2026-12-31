---
name: hindi-horror-3d
description: Make Hindi horror Shorts and Reels with real 3D characters, and reuse the same characters in every video. Covers the whole job - scary story, original cast, storyboard, voice (ElevenLabs or the user's own recording), word-by-word Hindi captions, sound and a finished 1080x1920 video - using only code, no Blender. Use it whenever the user wants a 3D horror video, a horror series or the next part, a new ghost or village character, a character sheet, or a new look for a saved character, even if they don't name the skill. Needs a computer where commands can run, with Python, Google Chrome and ffmpeg.
---

# Hindi horror 3D

Sculpted 3D people with long faces, huge eyes and heavy shawls, lit by firelight and cold moonlight. Every character is a small text file. The same file always gives the same face, so a character can come back in any video.

`V` below means: `python "<this skill folder>/scripts/horror3d.py" --work "<workspace>"`. On Mac and Linux use `python3`. The workspace is the user's own folder for these videos: ask where they want it, or suggest `Horror Videos` in their Videos folder. Never write inside the skill folder, because an update would erase it.

```
<workspace>/characters/<id>/character.json, sheet.jpg     the reusable cast
<workspace>/videos/<story-id>/story.json, voice.mp3, storyboard-1.jpg, preview.mp4, final/
<workspace>/sounds/<name>.mp3                             optional: the user's own sounds
```

The user may not write code. Run every command yourself, explain in simple words, and show pictures instead of file contents.

## First time only
1. Run `V setup`. If something is missing, tell the user what will be installed, then run `V setup --install`. It needs Python 3.9+, Google Chrome and ffmpeg. It cannot install Chrome or ffmpeg itself: help the user with those.
2. If Python refuses to install packages ("externally managed"), make a virtual environment in `<workspace>/.venv` and use its Python for every `V` command.
3. If there is no Google Chrome, or on Linux, run `python -m playwright install chromium`.
4. If setup says no graphics chip is in use, tell the user rendering will be slow.
5. To show that it works, copy `examples/sample-kuan` to `<workspace>/videos/sample-kuan` and run `V storyboard` on it.

## Rules that always apply
- **Ask before anything that costs credits**, and say the cost first if you can see it. One voice take, never made again without asking.
- **Stop for a yes** at the characters, the storyboard and the finished video.
- **Never post, schedule or publish** by yourself.
- **Original cast.** The three `sample-` people only show how a character file works. Make new characters for the user's own videos, so that their channel has its own faces.
- Look at every picture yourself before you show it. Say honestly what you could not check, such as how a sound feels.

## Making a video

1. **Story.** Read `references/story.md`, then write the script. Check it: under 60 seconds, at most 16 lines and about 120 words. If the user already gave a script, keep their words.
2. **Cast.** Run `V characters` first and reuse the user's own people who fit. Make a new one when the story needs it (see below). Viewers come back for faces they know, and reuse saves time.
3. **Shot plan.** Read `references/shots.md` and write `videos/<story-id>/story.json`. Look at `examples/sample-kuan/story.json` for the format. A new shot at least every 3 seconds, and something frightening in the very first frame.
4. **Storyboard.** Run `V storyboard videos/<story-id>/story.json`. Open the pictures and look at every shot yourself before showing them. Fix cut-off heads, hands over faces, empty frames, text over a mouth and wrong caption colours. Redraw only what changed with `--only 4a,9b`. Use `--three` for shots with movement.
5. **Stop.** Show the script, the storyboard and any new character sheets together, and wait for a yes. The voice costs credits and the final render takes time, so this is the cheap moment to change things. `V preview` makes a small video with sound and estimated timing if the user wants to see it move.
6. **Voice.** After the yes, join all the `voice` lines and make **one** take, one narrator voice for the whole video. Save it as `voice.mp3` beside the story.
   - With an ElevenLabs tool connected: suggest three voices for a new series and let the user choose. Use the same voice for the whole series.
   - Without one: give the user the text to paste on the ElevenLabs website with their own account, or to read aloud and record on a phone. Remove the `[tags]` if they record it themselves. Ask for the mp3.
7. **Timing.** Run `V align videos/<story-id>/story.json`. The first time it downloads a free speech model. It reports the length and any line it could not match.
8. **Video.** Run `V render videos/<story-id>/story.json`. If it stops halfway, run it again: finished parts are kept. It ends with a check list. Fix every line marked FIX. The two `phone` lines remove everything below 500 Hz, as a phone speaker does: each background may lose 10 dB at most. Look at one more storyboard with the real timing before saying it is done.
9. **Posting text.** Read `references/posting.md`. Save `final/metadata.json`.

If the folder has its own CLAUDE.md, AGENTS.md or GEMINI.md, those rules win over this file.

## Characters

- `V characters` lists everyone, with where they were used.
- **New person:** `V new-character --id kamla-tai --from sample-old-woman`, edit the new `character.json` using `references/characters.md`, then `V sheet kamla-tai`. Change the face shape as well as the colours. Look at the sheet, adjust, repeat.
- **Lock:** when the user likes a face, run `V approve <id>`. From then on the tool refuses a changed file. This protects a series from a face that slowly drifts.
- **Same person, changed:** older, dead, bloodless, in other clothes. Make a new look: `V new-character --id kamla-tai-dead --from kamla-tai`. Change only what the story changed, so people still recognise them.

## Being honest about limits
Hands are simple, mouths open and close with the voice but don't form exact letters, and characters don't touch or hold each other precisely. Hide this with close-ups, darkness, shawls and quick cuts. If a story needs something the stage can't do (see the lists in `references/shots.md`), change the shot and tell the user.

The captions show Hindi and English letters. Other languages in the same script, such as Marathi, need `language` in story.json. Other scripts need another font.

Keep it frightening without gore. Stories and faces must be original: no real people, no real incidents presented as true, nobody else's characters. A video the user shares is for learning pace and mood, not for copying.
