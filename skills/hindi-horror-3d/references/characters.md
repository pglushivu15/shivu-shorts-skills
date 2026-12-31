# character.json

```json
{ "id": "baba", "name": "बाबा", "about": "who they are, one line", "caption": "#ffd27a", "status": "draft",
  "face": {"age": 1.15, "width": 0.96, "length": 1, "nose": 1.25, "cheek": 1.15, "hollow": 1.1, "chin": 1, "lips": 1, "ears": 1.15, "female": 0, "grin": 0, "smile": 0, "dead": 0},
  "look": {"skin": "#9c6f4e", "iris": "#3b2a1c", "eyes": "human", "freckles": 0.9, "cracks": 0, "lip_color": "#8d3a36", "bindi": "#a3151c", "teeth": "#d9cfba", "facial_hair": {"moustache": 0.95, "beard": 0.75, "color": "#d8d2c6"}},
  "brows": {"density": 1, "thick": 1.2, "color": "#cfc8ba"},
  "hair": {"type": "none", "color": "#1a1412"},
  "headwear": {"type": "turban", "color": "#cfc3aa", "accent": "#8e2f2a", "size": 0.92},
  "shawl": {"type": "wrap", "color": "#6b4a35", "accent": "#b9925e", "pattern": "check"},
  "body": {"type": "kurta", "color": "#8d8272", "accent": "#8a6a3a", "legs": "#8d8272"},
  "extras": [] }
```

| Field | What it does | Good range |
|---|---|---|
| age | wrinkles, eye bags | 0.1 young, 0.4 hero, 1.2 old, 1.4 ancient |
| width, length | face shape | 0.88-1.05, 0.9-1.15 |
| nose, cheek, chin, lips, ears | size | 0.7-1.35 |
| hollow | sunken cheeks | 0.6 healthy, 1 thin, 1.25 starved |
| female | softer brow, jaw and nose | 0-1 |
| grin | 1 = fixed grin with teeth | 0 or 1 |
| dead | grey sockets, cracks, no blinking | 0, or 0.8-1 |
| eyes | `human`, `ghost` (white glow), `black` | |
| hair.type | `none`, `short`, `bun`, `long` | |
| headwear.type | `none`, `turban`, `pallu` | |
| shawl.type | `wrap`, `none` | patterns: `butti` `check` `stripes` `plain` |
| body.type | `kurta`, `sherwani`, `sari`, `none` | |
| extras | `sehra` = garland veil | |
| facial_hair | above 0.45 grows real hair, below is a shadow | 0-1 |

`"kind": "horse"` at the top level makes a horse and uses only `look.skin`, `look.cloth`, `look.accent`.

## Extra options
All of these are off unless the file asks for them.

| Field | What it does |
|---|---|
| `body.size`, `body.head`, `body.hands` | child body. Size 0.64, head 1.3 and hands 0.8 is about 8 years old |
| `face.child` | 1 = a child's own skull: round cheeks, button nose, thin neck, no eye bags. Use it with `body.size` and `look.eyes: young` |
| `face.jaw`, `face.snub` | 1 = wide jaw with full round cheeks; 1 = short, small nose |
| `face.soft_mouth` | 1 = rounded mouth corners and a rounder open mouth |
| `face.tuck` | 1 = sinks the outer end of one brow ridge that can poke through `long` hair on a hollow face |
| `face.jowl` | 0-1 heavy cheeks and double chin |
| `headwear.type` | `monkey` = knitted monkey cap, `topi` = Nehru-style cap |
| `hair.type` | `crop` = close-cut hair with sideburns (better than `short`, which looks like a bowl), `plaits` = two plaits with `ribbon` colour, `parted` = flat parted hair for under a pallu |
| `hair.grey` | 0-1 grey streaks, with `grey_color` |
| `hair.type: wet` | soaked, shoulder-length hair: middle parting, uneven tips, strands stuck to the forehead and cheeks |
| `body.build: natural` | the best body, so set it for every new person. Sloping shoulders, sleeves and loose pyjamas that fold, and a skirt that swings with the legs. With `sari`: pleats, a pallu over the left shoulder, and a `pallu` headwear that settles on the shoulders |
| `body.shoes` | a colour gives plain juttis. Use it for living people; dead people stay barefoot |
| `look.soft_light` | `true` = softer night light on a heavy face |
| `look.rings` | dark rings under the eyes: 1 = normal, 0.6 = lighter, 0 = none |
| `extras` | `glasses` = round glasses, frame colour in `look.glasses` |
| `shawl.type` | `thin` = light shawl with two loose ends |
| `finish` | a surface over the whole person, the shape stays the same: `{"dust": 0.9}` = covered in old dust, `{"shadow": 1}` = a black shadow with only two white eyes |
| `body.collar` | true = small stand-up collar. Use it whenever the neck is bare, it hides the join |
| `look.facial_hair.thick` | 1-1.8 fuller moustache. For women and girls set `moustache` and `beard` to 0 |
| `look.facial_hair.lift` | 1 = a long moustache goes up with the lip when the mouth opens, so no hair crosses the mouth. The closed mouth looks the same |
| `look.facial_hair.stubble` | 0.5-1 short stubble on the jaw and upper lip |
| `brows.tilt`, `brows.lift`, `brows.cock` | resting brow: tilt + is sad, - is stern (-0.3 to 0.3). lift raises both (0-0.06), cock raises one |
| `brows.shape` | `straight` = flat, steady brows; `arch` = curved, curious brows |

**Making people look different.** Change shape before colour: width, length, nose, ears, hollow and age. Then headwear and shawl. Give each speaking person a different `caption` colour that is easy to read on dark: warm cream for the hero, yellow for helpers, green for elders, pink for the ghost.

**Widows** wear no bindi, sindoor or red. **Children** may appear in a story but never in a cruel or graphic shot.

**Hidden identity:** keep `name` as ??? until the story reveals them.

## Ordinary clothes
All opt-in and only with `body.build: natural`.

| Field | What it does |
|---|---|
| `body.cut` | `shirt` = short shirt with buttons (`buttons` colour, `lost` [3] = the third button is missing), `frock` = fitted top and gathered skirt |
| `body.sleeves: half`, `body.shorts`, `body.leggings` | short sleeves with bare arms, shorts with bare legs, narrow trousers |
| `body.collar: shirt` | turned-down shirt collar |
| `body.vest` | a colour gives a sleeveless knitted sweater |
| `body.shoe_type` | `flip` rubber slippers, `chappal` leather, `sandal`; colour in `body.shoes`, `mud` 0-1 |
| `shawl.type: sheet` | plastic rain-sheet round the shoulders |
| `hair.type` | `mop` = thick messy boy's hair, `fringe` = close-cut with a wet fringe |
| `hair.temples` | 0-1 grey only at the temples (with `crop`) |
| `look.glasses_wire` | thickness of the frame, 0.011 = thin wire |
| `look.facial_hair.flecks` | grey hairs in the stubble |
| `body.neck` | 0-0.5 lowers the head of a person with a collar, so the neck looks shorter |
| `body.kid_hands` | `true` = short round fingers and a child's bare feet |
| `brows.fear` | 1 = in `scared`, `terror` and `panic` the brows go up and the pupils get small |
| `look.glasses_clear` | `true` = less shine on the glasses, so the eyes stay visible |

With `body.shorts` a seated person shows the shorts, not a skirt of cloth.
