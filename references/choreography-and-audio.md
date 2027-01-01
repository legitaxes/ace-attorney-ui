# Ace Attorney Trilogy — Choreography, Sprite Lifecycle, Desk Slams & Audio Reference

Distilled from **Phoenix Wright: Ace Attorney Trilogy (PC Remastered)** courtroom gameplay and the production v4 courtroom engine.

---

## 1. Seven-Stage Trial Pacing Arc

| Stage | Camera | Transition | UI & Sprite State | Audio |
|---|---|---|---|---|
| **1. Intro Stamp** | `intro_black` | `fade_black` | Pure `#000000`, `hide_nameplate: true`, 3 centered `#4CE64C` lines | `sfx: typewriter` (55ms debounce), `bgm: null` |
| **2. Wide Courtroom** | `wide` | `cut` | Full symmetric courtroom (Scales arch, balconies, witness stand) | Looping `gallery_murmur` (`0.34×` gain), `bgm: bgm_court` |
| **3. Single Gavel & Openings** | `gavel` → `judge` → `prosecution` → `defense` | `cut` | Silent **single** gavel cutaway (`hide_dialogue_box: true`, NO `"Order!"` at start) stops `gallery_murmur` → Judge opens court → Prosecution ready first, Defense ready second (composed `idle`/`talking`, **no desk slams**); opening exhibit admitted (`evidence_added`, top-left exhibit card) | `sfx: gavel` (1×), `evidence_added`, speaker `blip_*` |
| **4. Witness Testimony** | `witness` | `cut` → `transition_fade: true` on exit | Blue `Witness Testimony` banner; top-left emerald `Testimony` pill pinned; centered `#FF9933` `-- Title --`; 4–6 green `#4CE64C` statements; **Press (`[Q]`), Present (`[Tab]`), `<<`, and Penalty Gauge LOCKED/HIDDEN** (`cross_exam_active: false`, only `>>` + `[Esc] Record`); on completion, hide dialogue box & fade full viewport to black (`~240ms` out → `100ms` dark swap → `240ms` in) before next dialogue starts | `sfx: testimony_start` → `bgm: bgm_moderato` → `bgm: "stop"` on exit fade |
| **5. Cross-Examination** | `witness` ↔ `defense` ↔ `prosecution` | `cut`; `pan_left`/`pan_right` on callouts & power-plays | Red-orange `Cross-Examination` banner; **unlocks `cross_exam_active: true`** after the banner clears: top-right 10-segment cyan Penalty Gauge slides in, green statements + `<<` / `>>` chevrons + `[Q] Press` & `[Tab] Present` active | `bgm: bgm_moderato` → escalates to `bgm_allegro` mid-trial |
| **6. Turnabout Showdown** | `defense` ↔ `prosecution` ↔ `witness` ↔ `counsel` | `pan_left` / `pan_right` (`260ms` blur); `flash_white` + `shake` on slams/shocks | Spiky `HOLD IT!` / `OBJECTION!` / `TAKE THAT!` starbursts; **desk slam** power-plays & counter-pushes; alternating Evidence popup (`left` Prosecution, `right` Defense); `#FF5828` emphasis terms; Penalty Gauge damage flash/drain | Hard `bgm: "stop"` (`20ms`) on `OBJECTION!` / desk-slam power-play → `realization` → `bgm_objection` → `bgm_suspense` → `bgm_truth` → `bgm_pursuit` (5+ beats) → `TAKE THAT!` `"stop"` → `bgm_pursuit_var` (5+ beats); `damage` on hits |
| **7. Crowd Uproar, Verdict & Confetti** | `wide` → `gavel` → `judge` → `gavel` → `wide` | `cut` | Post-breakdown 3-beat uproar: (a) silent wide crowd roar (`gallery_murmur`, `bgm: "stop"`), (b) silent `gavel_triple` cutaway (`hide_dialogue_box: true`), (c) Judge sternly at bench `"Order! Order! Order in the court!"` → Judge check-in & lead-in → silent **single** `gavel` cutaway (`hide_dialogue_box: true`) → silent two-beat `"Not"` (left) → `550ms` → `"Guilty"` (right) stamp → `wide` courtroom + multicolored rectangular confetti | `gallery_murmur` → `gavel_triple` (3×) → `gavel` (1×) → `verdict_slam` × 2 → `verdict_fanfare` + `bgm_verdict` (or `bgm_reminiscence` on somber `Guilty`) |

---

## 2. Beat Object Contract (Screenplay Compiler ↔ Theater Renderer)

```json
{
  "speaker": "prosecutor | defender | judge | witness | co_counsel | narrator",
  "character_id": "phoenix | edgeworth | payne | franziska | manfred | godot | gumshoe | larry | lotta | maggey | grossberg | mia | judge",
  "camera": "intro_black | wide | gavel | defense | prosecution | judge | witness | counsel | evidence",
  "pose": "idle | talking | point | desk_slam | smug | sweat | confident | damaged | gavel | shocked | thinking | paper | breakdown | point_idle | desk_slam_idle | smug_idle | sweat_idle | confident_idle | paper_idle | thinking_idle | gavel_idle",
  "text": "The contradiction is right here in compose.yaml, line 42!",
  "text_style": "spoken | thought | testimony | title | intro_stamp",
  "emphasis_terms": ["compose.yaml, line 42"],
  "transition": "cut | pan_left | pan_right | flash_white | fade_black",
  "transition_fade": false,
  "shake": false,
  "banner": null,
  "callout": null,
  "testimony_badge": true,
  "cross_exam_active": true,
  "evidence_ref": "ev_01",
  "evidence_popup_side": "right",
  "evidence_added": false,
  "gauge_visible": true,
  "penalty_delta": 0,
  "verdict_slam_parts": null,
  "confetti": false,
  "hide_nameplate": false,
  "hide_dialogue_box": false,
  "sfx": "objection_defender",
  "bgm": "stop"
}
```

### Timing Constants (PC Remastered Feel)
- **Normal bench cut:** `0 ms` (instant).
- **Horizontal motion-blur whip-pan:** `260 ms` cubic ease-in-out across wide `pan_strip` panorama.
- **Testimony exit fade (`transition_fade: true`):** `~580 ms` total after the final Witness Testimony statement — hide dialogue box + `bgm: "stop"` → `240 ms` full-stage fade to black (veil above HUD/pill) → `100 ms` dark breath while swapping camera & clearing `testimony_badge: false` → `240 ms` fade back in → reveal dialogue box and begin typing the next line (instant swap under `prefers-reduced-motion`).
- **White impact flash:** `110 ms` linear decay from `0.92` opacity to `0`.
- **Screen shake recoil:** `240 ms` damped 5-step jitter (`±8px`).
- **One-shot impact sprite hold (`ONE_SHOT_IMPACT_MS`):** `1150 ms` before settling into `<pose>_idle` or freezing onto sibling `<canvas>`.
- **Typewriter reveal:**
  - Intro stamp: `85 ms/char` (`45 ms` min), `420 ms` pause on newline, `typewriter` SFX debounced at `55 ms`.
  - Spoken/thought/testimony: `24–32 ms/char`, `blip_*` every 2nd visible non-space character.
- **Callout starburst hold:** `650–800 ms` before whip-pan to speaker pose.
- **4-frame stitched 16:9 gavel cutaway animation:** `0–110 ms` Frame 0 (Raised) → `110–145 ms` Frame 1 (Mid-Plunge) → `145–235 ms` Frame 2 (Impact Slam + wooden knock + subtle shake) → `≥ 235 ms` Frame 3 (Resting on mahogany block).
- **Gavel triple strike cycle (`340 ms`):** Impact frames, screen shakes, and `gavel` audio strikes lock at `145 ms`, `485 ms`, and `825 ms` (audio offsets `0 s, 0.34 s, 0.68 s` with gain weights `[1.0, 0.96, 1.02]`). Auto-advance hold: `1050 ms` for single gavel, `1500 ms` (floored at `1250 ms` even at `2×` speed) for `gavel_triple`, and `1450 ms` (floored at `1050 ms`) for silent wide crowd roar (`gallery_murmur`).
- **BGM hard stop (`BGM_HARD_STOP_SEC`):** `20 ms` linear ramp to `0.0` (sounds instantaneous with zero speaker pop/click).
- **Two-beat Verdict Slam:** Beat 1 (`"Not"`, left) at `t = 0 ms` (`verdict_slam` + shake) → Beat 2 (`"Guilty"`, right) at `t = 550 ms` (`verdict_slam` + shake) → hard cut to Wide Courtroom confetti at `t = 1450 ms`.

---

## 3. Sprite Layering, Mouth-Flap Stop & Frame-0 One-Shot Replay

Visual authenticity breaks immediately if sprites float in front of the desk, mouths keep moving after dialogue finishes, or `desk_slam.gif` starts half-way through its animation. Enforce all four rules:

1. **Foreground Oak Bench Sandwich:** Render the live animated `.gif` sprite in **Layer 2** and the transparent HD oak bench (`bench_defense`, `bench_prosecution`, `bench_judge`, `bench_witness`, `bench_counsel`) in **Layer 3** directly in front of the sprite, beneath flashes, callouts, confetti, and dialogue.
2. **Closed-Mouth Resting Map (`RESTING_POSE_MAP`):**
   - `talking` / `idle` → `idle`
   - `point` → `point_idle`
   - `desk_slam` → `desk_slam_idle`
   - `smug` → `smug_idle`
   - `sweat` → `sweat_idle`
   - `confident` → `confident_idle`
   - `paper` → `paper_idle`
   - `thinking` → `thinking_idle`
   - `gavel` → `gavel_idle`
   - Swap immediately to the closed-mouth resting sprite the moment typing finishes, on every `thought` beat (internal monologue never moves lips), and whenever the camera shows a non-speaking bystander.
3. **One-Shot Frame-0 Replay (`ONE_SHOT_IMPACT_POSES`):**
   - `desk_slam`, `damaged`, `shocked`, and `breakdown` are **one-shot impacts**.
   - For `blob:` GIF URLs, **never** append `?play=<nonce>` (browsers reject query strings on `blob:` URLs); mint a fresh `URL.createObjectURL(blob)` (revoking the previous replay URL) and reset `img.src` so playback ALWAYS starts cleanly at frame 0.
   - Apply CSS recoil classes only to `damaged`/`breakdown` — **never** add CSS bounce animations or canvas shockwave rings to `desk_slam` or `gavel` (rely strictly on real sprites + subtle damped screen shake).
4. **Post-Impact Freeze / Settle (`1150 ms`):**
   - After `ONE_SHOT_IMPACT_MS` (`1150 ms`), transition `desk_slam` → `desk_slam_idle` (hands planted on oak desk, eyes blinking, mouth closed).
   - For poses without a `*_idle` companion (`damaged`, `shocked`, `breakdown`, or partial asset packs), capture the current frame onto a sibling `<canvas>` freeze layer and hide the `<img>` GIF so the pose holds cleanly instead of looping endlessly.

---

## 4. When to Desk Slam (Detailed Visual + SFX Choreography)

A desk slam is a physical power move on the Defense or Prosecution oak bench. Every slam combines four synchronized signals:
- **Sprite:** `pose: "desk_slam"` (replayed from frame 0 → settles into `desk_slam_idle` after `1150 ms`)
- **SFX:** `sfx: "desk_slam"` (heavy oak transient + sub-bass thud; omit only when an exact-frame voice callout like `hold_it_defender` owns that beat's SFX slot)
- **Motion:** `shake: true` (`240 ms` damped recoil) + `transition: "pan_left"` (Defense) or `"pan_right"` (Prosecution) when stealing the floor from the opposite bench
- **Audio Cut:** `bgm: "stop"` on hostile power-play interruptions, or launching `bgm_objection` / `bgm_pursuit` / `bgm_suspense` right on the slam

### The 6 Canonical Desk-Slam Triggers

| # | Scenario | Speaker | Beat Recipe |
|---|---|---|---|
| 1 | **Prosecutor Power-Play / Counter-Loophole** | Prosecutor | `pose: "desk_slam"`, `sfx: "desk_slam"`, `shake: true`, `bgm: "stop"`, `transition: "pan_right"` — cuts Phoenix's `Objection!` dead to spring a devastating trap |
| 2 | **Seizing Momentum After Contradiction** | Defense | `pose: "desk_slam"`, `sfx: "desk_slam"`, `shake: true`, `bgm: "bgm_objection"` (or `"bgm_pursuit"`), `transition: "pan_left"` — locks in the turnabout after exposing a clash |
| 3 | **Heated High-Stakes Press** | Defense | `pose: "desk_slam"`, `callout: "HOLD IT!"`, `sfx: "hold_it_defender"` (or `"desk_slam"` on follow-up beat), `shake: true` — pressing a critical weak claim in testimony |
| 4 | **Cornered Stand / Boss-Fight Pushback** | Defense or Prosecutor | Defense fighting back (`"Not so fast! The proof is staring right at us!"`) or Prosecutor pushing back mid-*Pursuit* (`"Impossible! That changes nothing!"`) with `sfx: "desk_slam"`, `shake: true`, whip-pan |
| 5 | **Sealing a Decisive Ruling / Blocker** | Prosecutor or Defense | Slamming hands on the bench to declare the case closed (`"Silence!"` / `"That settles it, Your Honor!"`) with `sfx: "desk_slam"`, `shake: true` |
| 6 | **1-2 Punch Escalation (`desk_slam` → `point`)** | Defense or Prosecutor | Beat 1: `desk_slam` + `sfx: "desk_slam"` + `shake: true` (`"Not so fast!"`) → Beat 2: `point` + `evidence_present` / `realization` (`"Look at line 42!"`) |

### Strict Desk-Slam Restraint Rules
- **Never slam in Act 1 openings** (`"The prosecution/defense is ready, Your Honor"`).
- **Never slam during `(thought)` inner monologue** — thoughts use `idle`, `thinking_idle`, or `sweat_idle` with mouth closed.
- **Never slam twice in a row by the same speaker** — hold `desk_slam_idle` on the follow-up line or escalate into `point`.
- **Only Defense and Prosecution slam desks** — Judge bangs the `gavel` cutaway (`gavel`/`gavel_triple`), Witnesses react with `shocked`/`sweat`/`damaged`/`breakdown`, and Co-Counsel leans in with `thinking`/`confident`/`point`.
- **Never replace `point` on the final `TAKE THAT!` knockout** — `desk_slam` sets up the turnabout; `point` lands the iconic accusing finger.
- **Budget:** Aim for **3–6 desk slams** across a full trial so every impact hits hard.

---

## 5. Canonical 13-Category / 12-Slot BGM Orchestration

### The Escalation Staircase
`bgm_lobby` → `bgm_court` → `bgm_moderato` → *(Testimony Exit Dark Fade + `"stop"`)* → `bgm_moderato` → *(Hard Stop `"stop"` on `OBJECTION!`)* → `bgm_objection` → *(Prosecutor Desk-Slam `"stop"` / `bgm_suspense`)* → `bgm_allegro` → `bgm_suspense` (Cornered Trap) → `bgm_truth` (Mia Breakthrough) → `bgm_pursuit` (5+ beats) → *(Hard Stop `"stop"` on `TAKE THAT!`)* → `bgm_pursuit_var` (5+ beats) → *(Silent Verdict Stamp)* → `bgm_verdict` (or `bgm_reminiscence` on somber `Guilty`).

| # | Category | Slot | Representative Trilogy OST | Gain Trim | Trigger |
|---|---|---|---|---|---|
| 1 | Pre-Trial Lobby | `bgm_lobby` | *Defendant Lobby ~ So It Begins* | `1.00×` | Lobby / pre-trial / Case Select |
| 2 | Trial Baseline | `bgm_court` | *Court is Now in Session* | `1.00×` | Gavel openings, calling witnesses, resets |
| 3 | Initial Cross-Exam | `bgm_moderato` (pairs w/ `bgm_cross_exam`) | *Cross-Examination ~ Moderato 2001* | `1.00×` | Testimony & Round 1 Cross-Examination |
| 4 | Escalated Cross-Exam | `bgm_allegro` | *Cross-Examination ~ Allegro 2001* | `1.00×` | Round 2+ / amended testimony as witness cracks |
| 5 | Hard Stop (Silence) | `"stop"` | *(20ms zero-click ramp to 0)* | — | Exact frame of `OBJECTION!`/`TAKE THAT!`, testimony exit fade, Prosecutor desk-slam power-play |
| 6 | Counterattack | `bgm_objection` | *Phoenix Wright ~ Objection! 2001* | `0.78×` | Seizing the floor after breaking a contradiction |
| 7 | Crisis & Twists | `bgm_suspense` | *Suspense* | `0.90×` | Cornered loophole trap, imminent `Guilty` verdict |
| 8 | Core Revelation | `bgm_truth` | *Announce the Truth 2001* | `0.94×` | Mia's `"Turn your thinking around!"` breakthrough |
| 9 | Climax | `bgm_pursuit` | *Pursuit ~ Cornered 2001* | `0.78×` | Alibi collapses (play `>= 5` back-and-forth beats) |
| 10 | Climax Knockout | `bgm_pursuit_var` (falls back to `bgm_pursuit`) | *Pursuit ~ Cornered (Variation)* | `0.78×` | Final decisive `TAKE THAT!` knockout (`>= 5` beats) |
| 11 | Tragedy / Somber | `bgm_reminiscence` | *Reminiscence ~ Class Trial* | `0.94×` | Somber confession or `Guilty` verdict aftermath |
| 12 | Verdict Victory | `bgm_verdict` | *Won the Lawsuit! ~ First Victory* | `1.00×` | Immediately after `Not Guilty` stamp & confetti |

### Audio Engineering Rules (Implemented in `assets/aa-audio.js`)
- **RMS Loudness Leveling:** Measure median active RMS across 250ms windows, normalize to `TARGET_BGM_RMS = 0.125` (clamped `[0.35, 1.25]`), then multiply by the track trim above so *Pursuit* and *Objection!* never drown dialogue or SFX.
- **Seamless Looping:** Trim MP3/OGG encoder padding to nearest zero-crossing. If an OST track ends with a studio fade-out tail (detected via trailing RMS drop below `0.5×` median), loop using equal-power `sin`/`cos` crossfades (`DEFAULT_CROSSFADE_SEC = 1.4s`) instead of an abrupt gap.

---

## 6. Canonical 42-Slot SFX Table & Strict Voice Isolation

### Strict Character-Accurate Voice Rule (Critical!)
- Voice callouts (`objection_*`, `hold_it_*`, `take_that_*`) **NEVER** fall back to a generic voice slot or another character's voice clip.
- If `objection_edgeworth` is uploaded, play `objection_edgeworth`. If it is missing, play the **non-voice WebAudio dramatic callout sting** pitched for that character (`defender: 1.0`, `prosecutor/edgeworth: 0.88`, `co_counsel: 1.12`, `payne: 0.98`, `franziska: 1.08`, `manfred: 0.78`, `godot: 0.84`) — never Phoenix's or Mia's voice!

| Group | Slots | Gain | Fallback Chain | WebAudio Synth Cue |
|---|---|---|---|---|
| **Typing & Blips (4)** | `typewriter`, `blip_male`, `blip_female`, `blip_judge` | `0.60×` / `0.50×` | `blip_judge → blip_male` | Mechanical click (`55ms` debounce); square/triangle/sawtooth speaker pips (`blip_female` for Mia, Franziska, Lotta, Maggey, narrator) |
| **Courtroom Authority (4)** | `gavel`, `gavel_triple`, `desk_slam`, `gallery_murmur` | `0.78×` (`murmur: 0.34×`) | `gavel_triple → 3× gavel` (`0s, 0.34s, 0.68s`) | Woody resonance knock + double-bounce; heavy sub-bass + oak transient; looping filtered crowd chatter (preload `gavel`/`desk_slam` and omit misnamed gunshot `sfx-gavel3.wav` rips) |
| **Testimony & Evidence (5)** | `testimony_start`, `evidence_present`, `evidence_added`, `realization`, `damage` | `0.78×` (`added: 0.80×`) | — | Rising brassy shimmer; upward arpeggio swoosh; sparkling `"shing!"` chime (`selectjingle`); `"dun-DING!"` shock; crunchy descending impact |
| **Voice Callouts (27)** | Generic `objection`, `hold_it`, `take_that` + `_defender`, `_prosecutor`, `_co_counsel`, `_edgeworth`, `_payne`, `_franziska`, `_manfred`, `_godot` | `0.95×` | **NONE** (strict voice isolation → non-voice synth sting) | Chordal brass hit + bright upper dramatic sting + desk-slam thud, pitched per character |
| **Verdict (2)** | `verdict_slam`, `verdict_fanfare` | `0.78×` | `verdict_slam → desk_slam` | Thunderous sub-bass + noise boom per word; triumphant major fanfare (or somber minor on `Guilty`) |
