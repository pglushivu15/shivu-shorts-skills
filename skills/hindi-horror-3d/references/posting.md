# Posting text

Titles, descriptions and captions are in Hinglish: Hindi in English letters, spelled the same way every time (nahi, kya, hai, mein, maut, raat). Text inside the video stays in Hindi script.

- Write 10 titles, score them for curiosity and for being clear in one second, keep the best 3. Under 100 characters, hook in the first 40.
- Never give away the ending in a title, caption or thumbnail.
- A series part ends with the part: "| Series Name Part 1".
- A different caption for each platform. End with one question, then the next-part line, then the hashtags.
- Next-part line: YouTube says "Subscribe karo", Instagram and Facebook say "Follow karo".
- At most 5 hashtags: #shorts (YouTube) or #reels (Instagram, Facebook), two horror tags, one for the story, and the user's own channel tag. Ask for their channel name and handle once and save it in `<workspace>/channel.json`.
- Say it is a made-up story if anyone could think it is real.

`final/metadata.json`:
```json
{"video_file": "", "language": "hi", "status": "draft", "publish_at": null,
 "title_options": [{"title": "", "style": "", "score": 0, "reason": ""}],
 "youtube": {"title": "", "description": "", "type": "short", "category_id": "1", "privacy": "public", "made_for_kids": false},
 "instagram": {"caption": "", "type": "reel", "share_to_feed": true},
 "facebook": {"caption": "", "type": "reel"}}
```

If the user has a posting tool such as Buffer connected and asks for it, save one draft for each of their channels and show them the text. Scheduling and publishing always wait for a time and a yes.
