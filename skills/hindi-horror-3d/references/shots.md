# story.json: the shot plan

The ids in the examples (`keshav`, `kaki`, `spirit`, `guest-man`) stand for your own characters.

Contents: [Top level](#top-level) · [Lines](#lines) · [Shots](#shots) · [Actors](#actors) · [Crowd](#crowd) · [Camera](#camera) · [Places and light](#places-and-light) · [Props and effects](#props-and-effects) · [Ash, light and the beating dhol](#ash-light-and-the-beating-dhol) · [Sounds](#sounds) · [Recipes](#recipes) · [Fixing pictures](#fixing-pictures)

Space: 1 unit is about half a head. People are about 12 tall, with the head centre at 10.3. `[x, z]`: x is right, z is towards the camera. `face: 0` looks at the camera side, 180 looks away, 90 looks to the right.

## Top level
`id`, `title`, `file_name` (English letters), `part` (top left, "कहानी का नाम · भाग 1"), `day`, `recap` (first 3 seconds, part 2 onwards; `recapY` 0.86 moves it below the caption when the top is full), `pace` (how fast the narrator really speaks, for the estimated timing: `{"base", "char", "gap", "line", "...", "।", "?", "!", ","}` in seconds; leave it out if you do not know), `max_seconds` 60, `language` (language of the voice for the timing, `hi` if left out), `tail` (seconds after the last word, 0.6-1.5), `narrator_color`, `colors` {id: colour} to override a caption colour,
`end` {`q` big question, `sub` small line, `hold` seconds, `handle` optional, `back` {`shot` "1a", `light` 0.25, `y` 0.65} = the question stands on a dark picture of that shot instead of plain black}, `lines` [...].

## Lines
```json
{"voice": "काकी फुसफुसाईं... [whispers] \"पीछे मत देखना।\"",
 "parts": [{"who": "narrator", "text": "काकी फुसफुसाईं..."}, {"who": "kaki", "text": "“पीछे मत देखना।”"}],
 "shots": [{"share": 0.6, ...}, {"share": 0.4, ...}]}
```
`voice` goes to ElevenLabs (with tags). `text`, or `parts`, is what appears on screen: same words, no tags. `who` sets the caption colour, and that person's mouth moves if they are in the shot. `share` splits the line's time between its shots. With `"from": "परछाई"` a second or later shot of the line starts exactly when that word is spoken.
`mix` on the story: `{"even": 0.8, "under": 0.6, "limit": 0.7}` for a narrator who whispers. `even` lifts whispered words to the level of the others, `under` is how much of the background stays while he speaks, `limit` keeps the loudest peak safe. It changes only the sound, so `render` keeps the finished pictures.
`hold` on a line: extra silent seconds after it, for a pause the voice doesn't have. The voice waits and everything later moves. It needs no new voice take.

## Shots
`set`, `light`, `actors`, `crowd`, `cam`, `props`, `fx`, `sfx`, `dhol` (true, "near", "far"), `silence` (true = only voice and heartbeats), `gain` (light strength, 1), `exposure`, `capY` (caption height, 0.775), `nocap`, `black`.

Only when a shot asks for them:
- **`focus`** `{"on": [x, y, z], "blur": 1}`: sharp at that point, soft everywhere else, like a real close-up.
- **`dark`** 0-1: everything around one place goes black. `darkAt` `[0.5, 0.43]` is the middle of what stays visible, `darkSize` `[0.5, 0.15]` its size (parts of the picture). `"dark": [0, 1, 0.3, 0.8]` closes in.
- **`beam`** `{"from": [x, y, z], "to": [x, y, z], "power": 0.6}`: puts the strongest shadow light at one fixed place. Use it to light one face, or to throw clear shadows.
- **`ownShadow`** true: put it on every shot of a new story. Without it the reach of the shadows comes from the first shot that was drawn, so a wide shot can lose its shadows. It is off by default so that old videos stay the same.
- **`flip`** true: the light comes from the other side. **`lamp`**: see "living and dead". **`lamps`** 0-1: how strong the place's own lantern light is (`aangan`, and the oil lamp of `room`, where 0 = out).
- **`without`** `["charpai", "tulsi", "lantern"]`: leaves these things of the courtyard out of the shot (in `lane` only `lantern`). `"doormarks"` takes away the painted diamonds that would show in the open house doorway: use it whenever `door` is open.
- **`swing`** 1 = normal, 6 = strong, or a moving value: how much the courtyard lantern swings.
- **`grab`** `{"who": "keshav", "left": true, "from": [-3.2, -0.5, 0.5], "reach": [0, 1, "उसका", 0.8], "close": [0, 1, "पकड़", 0.22]}`: a hand with red bangles comes out of the dark and its fingers and thumb really close round that person's wrist. `from` = where the arm comes from, seen from the wrist. `reach` 0 = far, 1 = there. `close` 0 = open, 1 = shut. `flip` 1 = it comes from behind, so fingers and thumb show in front. Also `bangles` (8), `skin`, `sleeve`, `far`, `size`, `shake`. The person needs a lifted hand: `"left": true, "raise": 1, "raiseTo": [2.3, 8.5, 1.5], "raisePole": [1, -1, 0.3]`. Keep the arm's cut end outside the picture.
- **Tied to a word:** where a setting takes `[from, to, start, end]`, you can write `[from, to, "word", seconds]`. It then starts when that word is spoken. Works in actors, props, `door`, `inside`, `grab` and `swing`.

## Actors
`{"id": "kaki", "at": [2.35, -0.35], "face": -38, "pose": "whisper", "mood": "stern", "look": "keshav"}`

- **pose:** `idle` `drum` `dance` `whisper` `reach` `claw` `chest` (hand on own chest) `hold` `torch` `run` `panic` (running for their life) `ride` `listen` (bends and puts an ear to someone's chest) `hang` (arms hanging, dead) `point` `ears` (hands on ears) `cover` (hands over eyes)
- **more poses:** `sleep` (lies on a charpai that comes by itself with a blanket: `at` = middle of the bed, `face` = where the feet point, `quilt` 0-3 = which blanket, `breath` 0 = the breathing stops) · `walk` (with `to`; the feet match the speed, 3.5 to 5.5 units a second looks natural. With `face` the other way the person walks backwards. Two people of one size who go the same distance walk in step. `step` 0-1 shifts the step, `stride` makes it longer) · `lantern` (holds a lamp low in front, with `"hold": "lalten"`) · `knock` (both fists beat on a door about 3.4 in front) · `loom` (stands bent over a sleeper with hanging arms, with `bend` 0.7-0.9)
- **hand up:** `raise` 0-1 lifts one hand, `raiseTo` `[side, height, forward]` says where to (`[1.95, 9.5, 1.15]`), `raiseArc` `[side, forward]` how far it swings out on the way, `raisePole` `[side, up, forward]` where the elbow points.
- **smaller changes:** `smile` 0-1 (closed or talking mouth, the saved face is never changed), `mutter` 0-1 or `[from, to, start, end]` (lips move without a voice, for counting or praying), `lips` false (someone else's mouth stays shut while this voice is heard), `shake` (how much a frightened person trembles, 1), `still` true (no breathing, no swaying), `scale`, `shadow` false (throws no shadow at all), `flat` 0.03 (thin as paper: for a figure on a wall), `dim` 0-1 (stands in the dark, only the eyes keep their light).
- **panic:** leans forward, long fast steps, arms pumping, shawl ends flying behind, frightened face, and one quick look back over the shoulder. Give it `to`: the person turns that way by themselves and the feet match the speed. Good distance: 10 to 20 for each second, up to 15 for a child, 5 to 12 in a sari. `glance`: false = no look back, `[0.3, 0.6]` = when it starts and ends (0-1 of the shot). It is left out in shots under 1.5 seconds. `left` true = over the other shoulder. In a crowd each person looks back at a different moment.
- **mood:** `calm` `scared` `terror` `panic` (wide eyes, panting mouth) `sad` `angry` `stern` `relief` `sleep` `dead` `hollow` (jaw hanging) `laugh`
- **look:** nothing = at the camera, another actor's id, `[side, up]` from -0.6 to 0.6, or `"away"`. Side and up can each move: `[[0.5, -0.54, 0.14, 0.66], 0.04]` slides the eyes from one side to the other.
- **turn, nod, tilt** (degrees) and **mouth** (0-1.2): a number, or `[from, to, start, end]` where start and end are 0-1 of the shot. `"turn": [0, 180, 0.45, 0.95]` twists a head right round.
- `to`: glide to this place during the shot (`"ease": "snap"` = in the first third). `float`: height off the ground. `y`: raise. `bend`, `lean`, `spin`, `darts` (eyes jump about), `tear` ("one", "both") with `tearAt`, `wet` true with `tear` (use it in every new video: small clear water, a thin wet line running down from the eye instead of the old white beads; `tearAt` -1 = the cheek is already wet when the shot starts), `blink` false, `eyes` "shut", `glow`, `tempo`, `hands` (`flat` `grip` `claw` `cup` `point`), `left` true to use the left hand.
- `hold`: `"dhol"` `"mashaal"` `"lantern"` `"lalten"` (old hurricane lantern with a real flame, best for close-ups; it swings when they walk, `turnLamp` turns it) `"diya"` `"thali"` or `{"prop": "card", "text": ["शुभ विवाह", "*मोहन", "संग"]}`. A `*` makes the line big and red.
- The same character twice: give the second one `"copy": "b"` and refer to it as `spiritb`. To show one person with another's file: `"as": "keshav-dead"`.

## Crowd
`{"use": ["guest-man", "guest-woman"], "n": 9, "layout": "rows", "rows": 3, "width": 10, "at": [0, -4], "act": {"pose": "hang", "float": 1.1}}`
Layouts: `rows` (width, rows), `arc` (radius, arc in degrees, curves around the hero), `ring` (radius). `move: [x, z]` glides everyone. `act` takes any actor setting. Crowd people are lighter copies, so use a normal actor for close-ups. Up to about 10 is comfortable.

## Camera
`{"on": "kaki", "size": "close", "angle": "left", "move": "push"}`
- **on:** an id, two ids (frames both), or a point `[x, y, z]`. **part:** `feet` `hands` `chest`.
- **size:** `extreme` eyes, `close` face, `medium` waist up, `full` body, `wide`, `epic`, or a number (height of the picture in units).
- **angle:** `front` `left` `right` `side` `side-left` `back` `low` `low-left` `low-right` `high` `top` `over-left` `over-right`, or `[turn, height]` in degrees. It follows the way the actor faces; add `"world": true` to ignore that.
- **move:** `push` `pull` `creep` `drift` `orbit` `rise` `crash` (fast zoom in) `still`. `amount` makes it stronger. `up`, `right` shift the frame. `roll` and `rollTo` tilt it. `shake` 0-1.
- **limits:** in `aangan` the camera stays inside the walls. `"free": true` lifts that, so check the picture. For something tiny write the point as `[[x, y, z]]`: then the size may go below 5.

## Places and light
- **set:** `maidan` (night ground, bonfire, huts, garlands), `bridge` (old plank bridge over a dark river), `lane` (between mud walls), `room` (mud room, barred window, diya), `banyan` (huge tree with hanging roots), `black`.
- **more places:** `kuan` (old stone village well: the well is at `[2.4, -9.5]`, so stand people left of it; look down into it with `on: [2.4, 4, -9.5]`, `angle: [20, 34]`), `haveli` (abandoned haveli from outside: big wooden door slightly open at `[0, -16]`, steps, broken windows; people stand at z -8 or nearer to the camera; size 42 shows the whole front), `aangan` (village courtyard: tulsi stand at `[-4.3, -4.6]`, charpai at `[5.4, -4.9]`, one hanging lantern; keep people between x -2 and 1.5).
- **the courtyard house:** `door` (0 shut, 1 open, or `[1, 0, 0.6, 0.85]` = it shuts by itself) and `inside` (0-1 = how strong the lamp in the house is) give `aangan` a real door at `[-0.6, -13.7]`, 4.6 wide, and a barred window at x 6 to 8.8. Someone in the doorway: `at` `[-0.6, -14.6]`, `y` 0.7, `scale` 0.93.
- **light:** `fire` warm, `moon` cold, `diya` from below, `red` danger, `ghost` pale from above. It is always placed around the subject so faces stay readable. Without `light`, the place decides.
- **living and dead:** in cold light (`moon`, `ghost`) every living person gets a soft lantern glow on the face and hands by themselves, and dark hair stays dark. The dead stay cold and blue. It never touches the background. `lamp` on an actor or a shot changes it: 0 = off, 0.5 = weaker, 1.3 = stronger. Use `"lamp": 0` for someone who only seems alive, or to drain the life from a face. `fire` and `diya` add a little of it, `red` and the place `black` with warm light none.
- **feet:** everyone standing in a place gets a soft dark shadow under the feet by themselves. It fades when a foot lifts, or when `float` or `y` takes the person off the ground.
- **bonfire:** near the `maidan` bonfire cloth keeps its own colour, so people can stand close to it.

## Props and effects
- **props:** `{"prop": "diya", "pos": [1, 0, 2], "rot": [0, 30, 0], "scale": 1}`. Props: `dhol` `mashaal` `lantern` `diya` `card` `thali` `roti` `box`, `lalten` (`"stand": 1` = on the ground, `light` = how strong), `charpai` (empty, with a folded blanket; `quilt` 0-3, `"bare": 1` = without), `kivad` (a wooden house door seen from inside, for a wall of `room`: `pos` `[1.6, 0, -6.1]`, `open` 0-1, `night` = the colour outside), `paper-hands` (two black hands thin as paper, held up in front of our own eyes; `turn` in degrees, 90 = seen from the side).
- **fx:** `embers` `mist` `clear` (nothing in the air) `cold` (drains colour) `red-edges` `flicker` `fade-in` `fade-out` `black` `stars` (a clear sky full of stars: use it when the sky fills much of the picture).

## Ash, light and the beating dhol
All of this is off unless a shot asks for it. Moving values are `[from, to, start, end]` or `[from, to, "word", seconds]`.

**On the shot**
- **`beat`** `{"every": 0.86, "until": "word", "loud": 1, "power": 1, "first": 0.1}`: every dhol in the picture beats by itself like a heart (dub-dub), the skins jump and dust flies. `every` may move, so the heart gets slower. It goes on over a cut if the next shot has `beat` too. The sound comes with it.
- **`prints`** `[{...}]`: footprints of grey ash that appear on the floor one by one, from one point to another. Settings: `from`, `to`, `n` how many, `at` when the first falls, `every` seconds between them.
- **`tint`** `{"color": "#a9a4ff", "from": [-5, 9, 7], "to": [4, 11, 6], "power": 26, "k": [1, 0, 0.5, 1]}`: one coloured light that moves over a face. `power` 26-60.
- **`gate`** `{"open": [0, 1, "word", 0.9], "x": 0, "night": 0.16, "mist": 0.5}`: a double door in the back wall of `room` that opens to the night. **`gust`**: the diya bends in the wind. **`dawn`** 0-1: the sky just before the morning (with `light: moon`). **`bonfire`**: how high the fire in `maidan` burns, 0.1 = burnt down.
- `gain` and `lamps` can move now, for a light that slowly goes.

**On a person**
- **`pose`:** `sit` (on the ground with crossed legs; `"seat": 2` = on the `kursi`), `handsup` (both hands off the dhol, frozen), `play` (two sticks, in time with `beat`; when the beats end the sticks stay up).
- **`ash`** `[0, 1, 0.05, 0.95]` with `wind` `[1.3, 1.0]`: the person turns grey and blows away from the top down. Give it 2.5 seconds or more, dark behind it, and a view where the face can be seen.
- **`only`** `"headwear"` shows only the turban, `"nohat"` everything else. Together, with a second copy of the person (`"copy": "b"`), the turban stays when the person is gone.
- **`feetBack`** true: the feet point backwards while they walk forwards. **`awake`** true with pose `sleep`: the eyes can be open in bed, then `mood` `["calm", "sleep", 0.25, 0.7]` closes them.
- **`mood`** as `["scared", "calm", 0.2, 0.7]`: one face slowly becomes the other. **`eyes`** as `[1, 0, "word", 0.9]`: they open. **`lids`** `"skin"`: shut eyes look like lids and not like stones, for close pictures of the dead. **`sweat`** 0-1. **`ease`** `[0.36, 0.9]` with `to`: the move starts later. **`wet`** `"chin"` instead of true: for a child, so the water stops at the edge of the small chin.

**Props:** `kursi` (chair), `takhti` (blackboard, `text`), `register` (`text`), `chowki` (low table), `thali` with `"food": true`, `photo` (faded, with a garland; `shape` 1, `wind`), `mala` (red beads; `snap` lets them roll away), `dandi` (a drum stick; `fall`), `raakh` (a small heap of ash), `ankhen` (two pale eyes in the dark; `from`, `to`, `go`).

## Sounds
Each place has its own background sound: a sound that can be heard on a phone, with a quiet deep layer under it for headphones. It starts by itself. The well has the rope creak in it, the haveli has wind and knocking wood, the courtyard and the lane have crickets and a dog far away. Add moments in `sfx`: `"sting"` or `{"name": "sting", "at": 0.8, "gain": 1, "flash": true}` (`at` = seconds after the shot starts). Or `"when": 0.5` = half way through the shot, or `"word": "बराबर"` = when that word is spoken.
- **Hits:** `scare` (or `sting`) `boom` `slam` `thunder` `heartbeat` `bone` `breath` `gasp` `bangles` `door` (or `creak`) `pulley` `whoosh` `bell` `drop` `giggle` (a small child laughs softly in the dark, 3 seconds) `thump` (one deep stroke on the dhol; `beat` plays it by itself)
- **Last the whole shot:** `riser` `swell` `whispers` `ghungroo` `shehnai` `run` (or `steps`) `anklets`
- **Where to use them:** `run` when someone runs (pose `panic` or `run`). `door` when a door or gate opens. `pulley` when the bucket or rope at the well moves. `anklets` when a ghost bride or spirit walks slowly, best before she is seen. `breath` when something is right behind the ear. `gasp` when the hero sees it. `bangles` when a hand shakes, falls or lets go. `scare` once, on the scare picture.
- **Better sounds:** the sounds in this skill are made with code, so they are free to pass on but simpler than real recordings. A user can put their own mp3 in `<workspace>/sounds/` with the same name and it is used instead: `kuan` `haveli` `aangan` (12 s backgrounds) `rain` (20 s) `heartbeat` `run` (4 s) `door` `pulley` `anklets` `breath` `giggle` (3 s) `scare` (2.5 s) `gasp` (2 s) `bangles` (1.5 s). They can make them with their own sound tool. Tell them the cost first.
- Rain has no place of its own: `"bed": "rain"` on a shot plays rain instead of the place's background.
- Every background must pass the phone test in `check`: with everything below 500 Hz removed it may lose 10 dB at most.
- `heartbeat`: `{"name": "heartbeat", "words": true}` beats on each spoken word, or use `n` and `every`. The picture pulses with it.

## Recipes
- **First frame:** ghosts already in view, low angle, one impossible detail in the middle.
- **Whisper:** two people, `on` both, size 6, then cut to the whisperer looking at the camera.
- **Something behind you:** hero close, the ghost glides in with `to` and `ease: snap`, lands about 1.4 to the side and 0.6 behind, `right: 0.55`.
- **Silence:** `silence: true`, `fx: ["clear", "cold"]`, wide, everyone in `hang`.
- **Heads turn:** crowd `face: 180`, `turn: [0, 180, 0.45, 0.95]`, sound `bone`. Then one ghost close.
- **Ear on chest:** hero `face: 90` at `[0, 0]`, ghost `face: -90` at `[4.75, 0.15]` with `listen`, camera on both with `world: true`.
- **Chase:** set `bridge`, hero `run` with `to`, crowd gliding behind with `move` and `reach`, `move: still`, `shake: 1`.
- **Panic chase:** hero `panic` with `to`, camera `on` the hero with `move: still`. First from the front (`angle: [16, 3]`, size 15) so we see the look back, then from the side (`angle: [-78, 3]`, size 16) so we see the steps and the shawl. Glide the ghost in behind with `to`.
- **Somebody has no shadow:** `"shadow": false`, a lantern or `beam` behind him, and one thing beside him that does throw a shadow.
- **A figure on the wall:** a black look (`finish.shadow`), `flat` 0.03, `shadow` false, standing just in front of the wall, light from the front.
- **A hand in the dark:** `room` with `light: ghost`, `lamps` 0, `dark` 0.92, `grab` with sound `bangles` on the word and `gasp` after it. Next shot: the eyes slide to the hand, then one second of silence with `hold`.
- **Someone we can't see walks past:** `turn` and `look` slowly from one side to the other, and the lantern on that side starts to `swing`.
- **The heart stops:** `beat` ends on the word, the arm stays up, `silence` and `hold` 1.2. No other sound.
- **Fast pictures of older parts:** about 1.2 seconds each, every one on its own word.
- **Last shot:** low angle, slow push, one small wrong thing (a hand on a beating chest, a tilt of the head).

## Actors in the dark
On an actor, anywhere: `shadow: "feet"` = no shadow on walls, only the soft dark spot under the feet. `eyeDim` 0-1 = darker eyes, for people who sit in the dark. A `thunder` sound with `flash: false` gives no white flash. `tint` also takes `reach` (how far the light goes) and `flick` 0-1 (how much it flickers): with `gain` 0.05 and `lamps` 0 that makes one small pool of lantern light.

## Fixing pictures
| Problem | Fix |
|---|---|
| Head cut off | bigger `size`, or raise the point in `on` |
| Hand covers the face | another pose, or the other side with `left` |
| Too dark | `gain` 1.3-1.6, or another `light` |
| A living face looks too orange, or a dead one looks alive | `lamp` 0.6 on that actor; check `face.dead` in the character file |
| Text on the mouth or on a prop | `up: -0.4`, or `capY` 0.80-0.86 |
| Empty or flat | crowd behind, `mist`, a lower angle |
| Two people overlap | 0.5 more space between them |
| Black only at the start or end of a shot | the camera stands inside a post or a wall there: turn it a few degrees or move it closer, then look again with `--at 0` and `--at 0.99` |

The stage cannot do: exact finger work, eating, hugging, water on skin, animals other than the horse, daylight, or city places. Suggest these with sound, shadow and close-ups instead.
