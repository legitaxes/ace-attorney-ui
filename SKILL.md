---
name: ace-attorney-ui
description: "Use whenever building, theming, animating, or writing scripts for Phoenix Wright: Ace Attorney Trilogy (PC Remastered) courtroom UIs, dialogue boxes, cross-examination HUDs, evidence popups, 8-slot Court Record modals, Case Select landing hubs, desk-slam/callout choreography, two-beat verdict slams, WebAudio SFX/BGM engines, or pluggable 396-slot courtroom ZIP asset packs. Strictly courtroom-centric (no Investigation mode)."
---

# Phoenix Wright: Ace Attorney Trilogy Courtroom UI, Audio & Choreography (PC Remastered)

Self-contained, framework-free, strict-CSP-safe courtroom visual system, sprite/animation contract, WebAudio SFX/BGM engine, dialogue writing guide, and 396-slot pluggable ZIP asset-pack specification modeled directly after **Phoenix Wright: Ace Attorney Trilogy (PC Remastered)**.

**Scope:** Strictly **courtroom-centric** (Lobby/Case Select → Intro Stamp → Openings → Witness Testimony → Cross-Examination → Turnabout Showdown → Verdict & Confetti). Does not cover overworld Investigation phases.

## Bundled References & Drop-In Runtime Assets

- `references/tokens.css` — Trilogy HD palette, dialogue micro-weave, 5 semantic ink colors, beveled nameplate, slanted emerald `Testimony` pill, 10-segment cyan Penalty Gauge, cyan/gold L-bracket corner reticles (CSS logical borders), whip-pan, impact flash, screen shake, desk-slam/damage recoil, verdict slam, and confetti keyframes.
- `references/components.css` — Complete drop-in component CSS for the 16:9 6-layer courtroom stage, dialogue box + keycap HUD, Evidence popup, 8-slot Court Record modal, starburst callouts, kinetic banners, two-beat Verdict stamp, and 2-column visual Case Select landing hub.
- `references/choreography-and-audio.md` — 7-stage trial pacing arc, JSON beat contract, exact ms timings, **When to Desk Slam** visual+SFX choreography, sprite lifecycle (21 poses, frame-0 one-shot replay, `*_idle` mouth-stop, canvas freeze), 13-category / 12-slot BGM escalation staircase, and 42-slot SFX cue & strict voice rules.
- `references/dialogue-craft.md` — Seasoned Trilogy Phoenix voice & `(thought)` cadence, Case 1 courtroom opening rhythm, varied Press/Shield/Revision/Breakdown escalation, Prosecutor/Witness roster rules (5 prosecutors, 5 witnesses) + pairing chemistry, Cornered → Mia Turnaround → `TAKE THAT!` climax, and exact Verdict cadence.
- `references/asset-pack-spec.md` — Schema v4 (396-slot) pluggable ZIP asset-pack spec (multi-prosecutor/witness rosters, 21 poses incl. 8 `*_idle`, 14 backgrounds incl. 5 foreground `bench_*`, 13 overlays, 42 SFX, 12 BGM), Court-Records & OST fuzzy alias matching, and strict zero-XSS upload validation.
- `assets/aa-audio.js` — Zero-dependency strict-CSP WebAudio engine (`CourtroomAudio` / `window.AceAttorneyAudio`): all 42 SFX slots with procedural Trilogy-inspired synths, strict character-accurate voice isolation, 12-track procedural BGM sequencer, automatic RMS loudness leveling, zero-crossing loop trimming, equal-power OST fade-out crossfading, and 20ms click-free hard stops.
- `assets/showcase.html` & `assets/showcase.js` — Standalone strict-CSP interactive courtroom stage, mini-trial player, desk-slam/callout/verdict trigger bar, 8-slot Court Record preview, Case Select hub preview, and 42-SFX / 12-BGM audio tester.

---

## 1. Visual Anatomy & 6-Layer 16:9 Stage

Do **not** turn an Ace Attorney courtroom into a dark SaaS modal with glowing cards or left-border accent stripes. Visual craft and audio impact are co-equal pillars; every courtroom screen obeys these exact rules:

### 1.1 Six-Layer Stage Stack (Bottom to Top)
1. **Background Wall (`backgrounds/*`):** One of 7 canonical 16:9 shots — `intro_black` (`#000000`, no art), `wide` (full symmetric courtroom with Scales arch, balconies, velvet-roped witness stand), `defense` (facing right + fluted white column), `prosecution` (facing left), `witness` (flanked dark-brown flags on gold-capped poles), `judge` (beneath gold Scales medallion), `counsel` (3/4 co-counsel angle), or `gavel` (4-frame full-bleed 16:9 stitched horizontal Capcom gavel slam strip — Raised → Plunge → Impact Slam → Resting — with zero artificial starburst or ray overlays). Use `pan_strip` during whip-pans.
2. **Live Character Sprite + Freeze Canvas:** Native animated `.gif` / transparent `.png` in a dedicated DOM layer, paired with a sibling `<canvas>` for freezing one-shot impact frames cleanly without looping.
3. **Foreground Oak Bench (`backgrounds/bench_*`):** Transparent foreground wooden desk (`bench_defense`, `bench_prosecution`, `bench_judge`, `bench_witness`, `bench_counsel`) layered **in front of** the character sprite so hands slam onto the desk and torsos sit naturally behind oak woodwork.
4. **Stage FX Layer:** White impact flash (`110ms`), anime speedlines, 320ms testimony-exit dark fade veil (`transition_fade: true`), and multicolored rectangular victory confetti (pink `#FF68A8`, yellow `#FFE048`, cyan `#48D8FF`, green `#5CE870`, white `#FFFFFF`).
5. **Courtroom HUD & Overlays:**
   - Top-left slanted emerald `Testimony` pill (`#1FA85A`) pinned throughout both Witness Testimony and Cross-Examination.
   - Top-right 10-segment slanted cyan-blue Penalty Gauge (`#38A8F0`, `skewX(-18deg)`) sliding in **only when Cross-Examination begins** (`cross_exam_active: true`, `gauge_visible: true`); flashing amber/red (`#FF4824` ↔ `#FFD440`) on `damage`.
   - **Witness Testimony vs. Cross-Examination HUD Lock:** During initial **Witness Testimony** (`testimony_badge: true`, `cross_exam_active: false`), players MUST listen through the testimony — show **only** forward `>>` advance and `[Esc] Record`, and **hide/disable** `[Q] Press`, `[Tab] Present`, `<<` previous-statement navigation, and Court Record evidence presentation. Unlock Press, Present, `<<` / `>>`, and the Penalty Gauge only once Cross-Examination begins (`cross_exam_active: true`).
   - Alternating corner Evidence Popup (square light-grey tile + steel-blue double border + 4 bright cyan `#38D8FF` L-bracket reticles) — **always opposite the speaker's head** (`left` for Prosecution, `right` for Defense), plus a framed top-left `ADDED TO COURT RECORD` exhibit card with artwork whenever `evidence_added: true`.
   - Kinetic horizontal slide banners (`Witness Testimony` cobalt `#1B6CE8`, `Cross-Examination` red-orange `#E83A18`), spiky comic starburst callouts (`HOLD IT!`, `OBJECTION!`, `TAKE THAT!`), and two-beat Verdict Slam (`"Not"` left → `550ms` → `"Guilty"` right).
6. **Dialogue Box & Modals:** Translucent dark-navy micro-weave panel (`rgba(10, 18, 42, 0.88)`) with `1px` silver borders (`#9CC0E8`), beveled steel-blue nameplate (hidden on `intro_stamp` and silent verdict slams), gold `<<` / `>>` chevrons, beveled keycap HUD (`[Q] Press`, `[Tab] Present`, `[Esc] Record`), 8-slot Court Record modal (hexagonal tab, gold banner, 3 ruled notebook lines, 8 dark-navy slots with 4 gold `#FFD230` L-bracket reticles), and visual **Case Select Landing Hub**.

### 1.2 Five Semantic Dialogue Text Colors
Always build text with safe DOM `Text` / `<span>` nodes — **never `innerHTML`**:

| Style | Color | Usage |
|---|---|---|
| `spoken` | `#FFFFFF` | Standard spoken courtroom dialogue |
| `thought` | `#68B8FF` | Inner monologue wrapped in parentheses `( ... )` — closed-mouth sprite! |
| `emphasis` | `#FF5828` | Inline high-impact terms (`emphasis_terms`: dates, `file:line`, contradictions) |
| `testimony` / `intro_stamp` | `#4CE64C` | Centered 3-line black-screen date/court stamp (`hide_nameplate: true`) & Cross-Exam statements |
| `title` | `#FF9933` | Centered testimony headers framed as `-- Testimony Title --` |

### 1.3 Sprite Lifecycle, Mouth-Flap Stop & Frame-0 One-Shot Replay
Every character supports **21 poses** (13 active + 8 resting closed-mouth `*_idle` companions: `point_idle`, `desk_slam_idle`, `smug_idle`, `sweat_idle`, `confident_idle`, `paper_idle`, `thinking_idle`, `gavel_idle`):
- **Instant mouth-stop:** The moment typewriter text finishes — and on every `thought` beat or non-speaking bystander shot — swap `talking` → `idle` and expressive poses → `<pose>_idle` immediately so mouths never flap in silence.
- **One-shot impact poses (`desk_slam`, `damaged`, `shocked`, `breakdown`):** Force animated GIF playback from **frame 0** safely — for `blob:` URLs, NEVER append `?play=<nonce>` (browsers fail to load query-suffixed `blob:` URLs); mint a fresh `URL.createObjectURL(blob)` (revoking the prior replay URL) and reset the `<img>` source cleanly. Hold for `1150ms`, then transition cleanly to `<pose>_idle` (e.g., `desk_slam` → `desk_slam_idle`) or freeze onto the sibling `<canvas>` if no `*_idle` sprite exists so impacts never loop endlessly. Never add CSS bounce animations or artificial shockwave rings on `desk_slam`.

### 1.4 Transition Grammar
- **Normal dialogue turns:** Instant hard cuts (`cut`, `0ms` crossfade). Never crossfade between benches.
- **Dramatic interruptions & power-plays:** `260ms` horizontal motion-blur whip-pan (`pan_left` / `pan_right`) across courtroom walls/pillars before snapping onto the target bench.
- **Testimony exit fade (`transition_fade: true`):** Right after the witness finishes their final green Witness Testimony statement, cut `bgm_moderato` (`bgm: "stop"`), hide the dialogue box, fade the full courtroom viewport smoothly to black (~`240ms`, covering the stage & `Testimony` pill), hold a brief `~100ms` dark breath while swapping to the post-testimony camera (`judge`/`prosecution`/`defense`) and clearing `testimony_badge: false`, then fade back in (~`240ms`) **before** revealing the dialogue box and typing the next line (instant swap under `prefers-reduced-motion`).
- **Shocks & contradictions:** `110ms` white impact flash + `240ms` damped screen shake (`±8px`).
- **Desk slams & gavel slams (zero cartoonish placeholder FX):** Rely strictly on the real character `desk_slam` sprite or 4-frame stitched `gavel_closeup` strip + subtle damped screen shake (`±7–9px`). Never draw white flashes, shockwave rings, yellow rays, radial starburst stripes, `gavel_impact` overlays, CSS slam bounces, or floating procedural hands.
- **Canonical Gavel Choreography (strict 3-case rule):**
  1. **Act 1 Opening:** Wide courtroom establishing shot (`gallery_murmur`) → silent **single** gavel cutaway (`camera: "gavel"`, `sfx: "gavel"`, `hide_dialogue_box: true`) → Judge opens court (`"Court is now in session..."`). **NEVER** play `gavel_triple` or `"Order! Order! Order in the court!"` at the start of a trial.
  2. **Crowd Uproar → 3× Gavel → Order! (3-beat sequence):** After a witness breakdown or bombshell, emit: (a) silent wide courtroom shot (`camera: "wide"`, `sfx: "gallery_murmur"`, `loop_sfx: true`, `bgm: "stop"`, `hide_dialogue_box: true`, hold ~`1450ms`), (b) silent **3× gavel cutaway** (`camera: "gavel"`, `sfx: "gavel_triple"`, `hide_dialogue_box: true`, hold ~`1500ms` floored at `1250ms` so all 3 strikes complete at any speed), (c) Judge sternly at bench (`camera: "judge"`, `pose: "gavel"`): `"Order! Order! Order in the court!"`.
  3. **Verdict Pronouncement:** Silent **single** gavel cutaway (`camera: "gavel"`, `sfx: "gavel"`, `hide_dialogue_box: true`, NOT `gavel_triple`) → silent Verdict Stamp (`hide_dialogue_box: true`, zero Judge text) → Adjournment.

---

## 2. When to Desk Slam (Visual + SFX Playbook)

The **desk slam** is Ace Attorney's signature physical punctuation — use it with intention so every slam feels thunderous rather than noisy.

- **Required 4-part recipe:** Always fire `pose: "desk_slam"` (replayed from frame 0, settling into `desk_slam_idle` after `1150ms`) + `sfx: "desk_slam"` (unless paired on the exact frame of a voice callout) + `shake: true` (`240ms` damped recoil) + camera cut/whip-pan (and `bgm: "stop"` or track shift on power-plays).
- **The 6 canonical moments TO desk slam:**
  1. **Prosecutor power-play interruption / loophole trap:** Cutting off Phoenix's momentum mid-argument (`sfx: "desk_slam"`, `shake: true`, `bgm: "stop"`, `transition: "pan_right"`).
  2. **Defense seizing momentum after breaking a contradiction:** Driving the clash home as `bgm_objection` or `bgm_pursuit` drops in (`transition: "pan_left"`).
  3. **Heated high-stakes Press:** Challenging an evasive witness (`"Wait a second! Did you read the rest of the file?"`).
  4. **Cornered desperate stand / Pursuit pushback:** Phoenix refusing to yield (`"Not so fast!"`) or Prosecutor firing back desperately during *Pursuit ~ Cornered*.
  5. **Sealing a verdict-deciding claim:** Declaring a clean exoneration or airtight blocker (`"Silence!"` / `"That settles it, Your Honor!"`).
  6. **1-2 punch setup before `point`:** Beat 1 `desk_slam` (lean in, claim the floor) → Beat 2 `point` (thrust finger forward on the smoking-gun proof).
- **When NOT to desk slam:**
  - Never on Act 1 routine openings (`"The defense/prosecution is ready, Your Honor"`).
  - Never on `(thought)` inner monologues (hands still, mouth closed).
  - Never on back-to-back beats by the same speaker (hold `desk_slam_idle` or escalate to `point`).
  - Never for Witness (`shocked`/`sweat`/`damaged`/`breakdown`), Judge (`gavel` cutaway + `gavel`/`gavel_triple`), or Co-Counsel (`thinking`/`confident`/`point`).
  - Reserve `point` — not `desk_slam` — for the decisive `TAKE THAT!` knockout accusation. Budget ~3–6 desk slams per full trial.

---

## 3. Audio & Music Orchestration (42 SFX + 12 BGM)

Audio timing drives Ace Attorney's emotional punch as much as the visuals. Drop in `assets/aa-audio.js` (`CourtroomAudio`) for full zero-dependency playback + WebAudio synthesis.

- **Escalation staircase (12 BGM slots):** `bgm_lobby` → `bgm_court` → `bgm_moderato` → *(Testimony exit fade + `"stop"`)* → `bgm_moderato` → *(Hard stop `"stop"`, `20ms`)* → `bgm_objection` → *(Prosecutor desk-slam `"stop"`)* → `bgm_allegro` → `bgm_suspense` (Cornered trap) → `bgm_truth` (Mia turnaround) → `bgm_pursuit` (5+ beats) → *(`TAKE THAT!` `"stop"`)* → `bgm_pursuit_var` (5+ beats) → *(Silent Verdict stamp)* → `bgm_verdict` (or `bgm_reminiscence` on somber `Guilty`).
- **Strict character-accurate voice rule:** Voice callouts (`objection_*`, `hold_it_*`, `take_that_*` for `defender`, `prosecutor`, `co_counsel`, `edgeworth`, `payne`, `franziska`, `manfred`, `godot`) **NEVER** fall back to a generic clip or another character's voice. If the exact character voice is missing, play the pitch-tuned non-voice WebAudio callout sting instead.
- **Mechanical SFX fallbacks & audio-visual lockstep:** `blip_judge → blip_male`, `gavel_triple → 3× gavel` (`0s, 0.34s, 0.68s`, locked to the 4-frame strip's `145ms / 485ms / 825ms` impact frames), `verdict_slam → desk_slam`. Preload critical SFX (`gavel`, `desk_slam`, `evidence_added`, `verdict_slam`) and compensate for decode/fetch latency per strike so audio, screen shake, and gavel Frame 2 land in exact lockstep. *(Warning: many Court-Records `sfx-gavel3.wav` rips are actually a ~0.97s gunshot/cannon sound; omit `sfx/gavel_triple` from packs so `CourtroomAudio` replays real wooden `sfx/gavel.wav` 3× cleanly.)*
- **Mix hygiene:** Auto-normalize BGM to `TARGET_BGM_RMS = 0.125` with per-track trims (`0.78×` on `bgm_objection`/`bgm_pursuit`/`bgm_pursuit_var`, `0.90×` on `bgm_suspense`), trim encoder padding to zero-crossings, crossfade OST fade-out tails, debounce `typewriter` at `55ms`, and keep ambient looping `gallery_murmur` tucked at `0.34×`.

---

## 4. Minimal Chrome, Case Viewport Header & Pluggable Asset Packs

- **Zero-Clutter Outer Header & Case Viewport Header:** Never clutter the outer top bar with Prosecutor/Witness cast pills, Court Record buttons, Ledger buttons, or Asset Pack buttons. Keep the outer top bar minimal (App Brand left; primary CTA + Close right). Place the **Case Title** inside the **case viewport header** directly above the 16:9 stage (`← Cases` + Case Title only — no Prosecutor/Witness badge). Keep Court Record access inside the courtroom's in-stage keycap HUD (`[Tab] Present` / `[Esc] Record`) rather than duplicating it in the header.
- **Case Select Landing Hub:** 2-column dark courtroom grid (`#0b1120` canvas, `#111a2b` cards, zero colored left-edge stripes) featuring unobstructed `2:1` thumbnails over the `wide` courtroom backdrop composited on an offscreen `<canvas>` that auto-measures each sprite's opaque alpha bounding box (`alpha > 20`) to strip empty side/bottom margins and place the unique **Witness + Prosecutor** pair flush to the floor with generous center gap & headroom. Use plain `Not Guilty` text (exception badges only for `Guilty`/`Continuance`), zero cast names duplicated in card text, search, and 4-segment verdict filters.
- **Versioned ES Module Cache-Busting:** Append `?v=<N>` query versions to `courtroom.js`, `placeholders.js`, `audio.js`, and CSS imports so browsers never serve stale renderer/audio modules across deploys.
- **Pluggable ZIP Asset Packs (Schema v4, 396 slots):** Supports drop-in `.zip` packs with 5 base roles + 5 prosecutors + 5 witnesses (× 21 poses = 315 sprite slots), 14 backgrounds, 13 overlays, 42 SFX, and 12 BGM, with Court-Records & OST fuzzy matching and strict zero-XSS limits (`.svg` forbidden). See `references/asset-pack-spec.md`.

---

## 5. Common Mistakes & Strict-CSP Guardrails

| Mistake | Authentic Fix |
|---|---|
| Crossfading benches on normal turns | Instant `0ms` hard cuts; reserve `260ms` whip-pans for callouts/power-plays and `320ms` dark dip for testimony exits |
| Playing another character's voice clip as fallback | Enforce strict voice isolation: missing character voice → non-voice WebAudio dramatic sting |
| Leaving character mouths flapping after text finishes or during `(thought)` | Swap immediately to `idle` / `<pose>_idle`, or freeze one-shot poses (`damaged`/`shocked`/`breakdown`) onto sibling `<canvas>` |
| Looping `desk_slam.gif` continuously or appending `?play=<nonce>` to a `blob:` URL | Mint a fresh `URL.createObjectURL(blob)` (revoking the prior replay URL) to replay from frame 0 for `1150ms`, then settle into `desk_slam_idle` |
| Drawing cartoon shockwave rings, yellow rays, radial starbursts, CSS bounces, or floating hands on gavel / desk slams | Rely strictly on real character `desk_slam` sprites or the 4-frame stitched `gavel_closeup` strip + subtle damped screen shake only |
| Playing `"Order! Order! Order in the court!"` or `gavel_triple` at Act 1 opening or verdict | Use a silent single `gavel` cutaway for Act 1 opening and verdict; reserve `gavel_triple` strictly for the 3-beat `wide crowd roar → 3× gavel → Judge "Order!"` uproar sequence |
| Shipping unversioned ES module imports (`placeholders.js`, `courtroom.js`, `audio.js`) | Version JS/CSS imports (`?v=N`) so browsers immediately pick up stage/audio updates without stale cached modules |
| Spamming `desk_slam` on openings, thoughts, or consecutive lines | Reserve desk slams for the 6 dramatic inflection moments (~3–6 per trial); never slam on thoughts or witnesses |
| Putting Evidence popup on the same side as the speaker | Always place opposite the speaker's head (`left` for Prosecution, `right` for Defense) |
| Keeping BGM playing across `OBJECTION!` / `TAKE THAT!` | Cut BGM abruptly (`"stop"`, `20ms` click-free ramp) on impact before dropping the next tier |
| Using `innerHTML`, inline `<script>`, inline `style=""`, CDN fonts, or `.svg` uploads | Tokenize text via DOM nodes, use CSS classes + `data-*`, self-host assets, block `.svg` in ZIP packs, respect `prefers-reduced-motion` |
| Cluttering the outer header with Prosecutor/Witness badges, Court Record, Ledger, or Assets buttons | Keep the outer top bar minimal; put only `← Cases` + Case Title inside the case viewport header, and keep Court Record inside the in-stage keycap HUD |
| Allowing Press (`[Q]`), Present (`[Tab]`), or `<<` during initial Witness Testimony | Lock & hide Press, Present, `<<`, and the Penalty Gauge while `cross_exam_active: false` (and on banner beats); allow only forward `>>` and `[Esc] Record` until Cross-Examination starts |
| Adding colored `border-left` / `inset 3px 0 0` AI accent stripes | Use crisp full-perimeter `1px` borders, double steel-blue frames, and cyan/gold L-bracket reticles |
