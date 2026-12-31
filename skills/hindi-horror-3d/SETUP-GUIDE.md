# Hindi Horror 3D skill: setup guide

This skill teaches your AI app to make Hindi horror Shorts and Reels with 3D characters. You describe the story in normal words, and the app does the technical work. You don't need to write code.

## What you need

| You need | Why | Cost |
| --- | --- | --- |
| A Windows, Mac or Linux computer | The videos are made on your computer | |
| Claude Code, Codex or Antigravity | This is the AI app that uses the skill | Depends on your plan |
| [Google Chrome](https://www.google.com/chrome/) | Draws the 3D pictures | Free |
| [Python](https://www.python.org/downloads/) 3.9 or newer | Runs the skill | Free |
| [ffmpeg](https://ffmpeg.org/download.html) | Saves the video | Free |
| [ElevenLabs](https://elevenlabs.io) account, or your own recorded voice | The narrator | ElevenLabs uses credits. Your own voice is free |

A computer with a graphics chip is much faster. The normal Claude or ChatGPT chat in a web browser is not enough, because the skill has to run programs on your computer.

## Install it

1. Save `hindi-horror-3d.zip` on your computer. Don't unzip it.
2. Make a new folder called `Horror Videos` and put the zip inside it.
3. Open that folder in Claude Code, Codex or Antigravity.
4. Paste this message:

```
Install the skill in hindi-horror-3d.zip for this app, so that I can use it in every project. Unzip it into your personal skills folder and read its SKILL.md. Then run its setup and help me install anything that is missing. Use this folder as my workspace. I don't write code, so please run everything yourself and explain in simple words. When setup says READY, show me the storyboard of the sample story.
```

5. When the app asks for permission to run a command or install something, read it and allow it.

You are ready when you see the pictures of the sample story, "कुएँ का जवाब". If the app doesn't find the skill later, close it and open it again.

## Install it by hand

Use this only if the message above did not work. Unzip the file and move the whole `hindi-horror-3d` folder to the place for your app. `~` means your own user folder, for example `C:\Users\YourName`.

| App | Put the folder here | Call the skill with |
| --- | --- | --- |
| Claude Code | `~/.claude/skills/hindi-horror-3d` | `/hindi-horror-3d` |
| Codex | `~/.agents/skills/hindi-horror-3d` | `$hindi-horror-3d` |
| Antigravity | `~/.agents/skills/hindi-horror-3d` | `/hindi-horror-3d` |
| Any other app that can run commands | Anywhere | Say: "Read SKILL.md in the hindi-horror-3d folder and follow it" |

Check that `SKILL.md` is directly inside the `hindi-horror-3d` folder, and not one folder deeper.

## Make your first video

Start with a message like this:

```
Use the hindi-horror-3d skill. Make a 45 second Hindi horror Short about a night guard who hears his own footsteps behind him. Make new characters for it. Show me the script, the characters and the storyboard, and wait for my yes before the voice.
```

1. **Script:** read it and ask for changes in normal words.
2. **Characters:** say what you like or don't like about each face. When you are happy, say "lock this character". Its face then stays the same in every video.
3. **Storyboard:** check one picture of every shot. Changes are free and quick here.
4. **Voice:** see the next section.
5. **Final video:** the app makes a 1080x1920 file with captions and sound. You find it in `videos`, inside the story's `final` folder.

For the next part, say "Make Part 2 with the same characters". The skill never posts anything by itself.

## Add the voice

Choose one way:

- **ElevenLabs connected to your app:** the app suggests voices and makes the narration with your credits. Ask for the cost first.
- **ElevenLabs website:** the app gives you the text. Paste it there, download the mp3 and put it in the story's folder as `voice.mp3`.
- **Your own voice:** read the text aloud, record it on your phone and save it as `voice.mp3` in the same folder.

Then say "The voice is ready". The first time, the app downloads a free speech model to match the captions to the voice. If your channel earns money, check that your ElevenLabs plan allows commercial use.

## Make it your own

- **Characters:** the three sample characters only show how it works. Ask for new people, so that your channel has its own faces.
- **Sounds:** the skill comes with simple sounds made by code. For better ones, put your own mp3 files in a `sounds` folder in your workspace. Ask the app for the file names.
- **Channel name:** tell the app your name and handle once, and it can add them to the video and the captions.

## If something goes wrong

| Problem | What to do |
| --- | --- |
| "NOT READY" | Say: "Run the setup again and fix what is missing" |
| ffmpeg is missing | Windows: `winget install Gyan.FFmpeg`. Mac: `brew install ffmpeg`. Then close the app and open it again |
| "could not open Chrome" | Install Google Chrome, or say: "Run playwright install chromium" |
| The final video is very slow | The computer has no graphics chip in use. Ask for a small preview first |
| The final video stopped halfway | Say "continue". Finished parts are kept |
| A line of the voice doesn't match | Check that the recording has the same words as the script |
