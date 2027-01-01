# Ace Attorney Trilogy Courtroom UI (`ace-attorney-ui`)

An open-source AI agent skill, framework-free strict-CSP CSS courtroom design system, zero-dependency WebAudio SFX/BGM engine, dialogue & desk-slam choreography guide, and 396-slot pluggable ZIP asset-pack specification modeled after **Phoenix Wright: Ace Attorney Trilogy (PC Remastered)**.

> **Scope:** Strictly **courtroom-centric** (Case Select Hub → Intro Stamp → Openings → Witness Testimony → Cross-Examination → Turnabout Showdown → Verdict & Confetti). Does not include Investigation phases.

## Live Demo

![Ace Attorney Trilogy Courtroom UI Demo](docs/demo.gif)

- **Watch full-resolution video:** [`docs/demo.mp4`](docs/demo.mp4) *(H.264, 1080×648)*
- **Static preview:** [`docs/preview-courtroom.png`](docs/preview-courtroom.png)

## Features

- **Authentic 6-Layer 16:9 Courtroom Stage** — 7 canonical camera framings (`intro_black`, `wide`, `defense`, `prosecution`, `witness`, `judge`, `counsel`, `gavel`), foreground oak bench sprite sandwiching, instant `0ms` bench cuts, `260ms` horizontal motion-blur whip-pans, Witness Testimony exit fade-to-black (`~580ms` out → swap → in before next dialogue starts), white impact flashes, and damped screen shake.
- **Trilogy HD Dialogue & HUD Primitives (`references/tokens.css`, `references/components.css`)** — translucent dark-navy micro-weave dialogue box, beveled steel-blue nameplate, 5 semantic text colors (white spoken, sky-blue `(thought)`, orange-red keyword emphasis, lime-green testimony/intro, centered orange title), slanted emerald `Testimony` pill, 10-segment cyan-blue Penalty Gauge with damage flashes, alternating corner Evidence Popup (always opposite the speaker's head), spiky `HOLD IT!` / `OBJECTION!` / `TAKE THAT!` comic starbursts, two-beat `"Not"` → `"Guilty"` verdict slam, multicolored confetti, **8-slot Court Record modal**, and **Visual Case Select Landing Hub**.
- **Desk Slam & Sprite Lifecycle Playbook (`references/choreography-and-audio.md`)** — exact 4-part desk-slam choreography (`pose: "desk_slam"` replayed from frame 0 for `1150ms` → settles into `desk_slam_idle`, `sfx: "desk_slam"`, `shake: true`, whip-pan/BGM hard stop), 6 canonical desk-slam triggers, strict anti-spam rules, instant closed-mouth `*_idle` stops when typing ends or during `(thought)` beats, and sibling `<canvas>` frame-freezing for one-shot impact poses (`damaged`, `shocked`, `breakdown`).
- **Zero-Dependency WebAudio Engine (`assets/aa-audio.js`)** — all **42 SFX** slots with procedural Trilogy-inspired synths, **strict character-accurate voice isolation** (never plays another character's voice as fallback), **12-track procedural BGM sequencer**, automatic RMS loudness normalization (`TARGET_BGM_RMS = 0.125`), zero-crossing loop trimming, equal-power crossfading for OST fade-out tails, and `20ms` click-free hard stops (`bgm: "stop"`).
- **Authentic Courtroom Dialogue Craft (`references/dialogue-craft.md`)** — seasoned Trilogy Phoenix `(thought)` cadence, addressing & voice rules for 5 prosecutors (Edgeworth, Franziska, Manfred, Payne, Godot) and 5 witnesses (Gumshoe, Larry, Lotta, Maggey, Grossberg), cast chemistry, Cornered → Mia Turnaround → `TAKE THAT!` climax pacing, and strict anti-slop guardrails.
- **Interactive Strict-CSP Showcase (`assets/showcase.html`)** — zero inline `<script>`, zero inline `style=""`, zero `innerHTML`, zero CDN fonts; includes a 12-beat mini-trial, Desk Slam / Callout / Verdict triggers, 8-slot Court Record modal, Case Select Hub, 12-track BGM staircase, and SFX soundboard.

---

## What You Need to Bring to Fully Utilize This Skill

This repository is **100% clean-room** and works immediately out of the box with procedural canvas art and WebAudio synthesized SFX/BGM. However, **copyrighted Capcom sprites, painted courtroom backgrounds, voice clips, and OST tracks are intentionally NOT bundled.**

To get the full **PC Remastered / Retro DS** audiovisual experience, bring the following:

| What to Bring | Required? | Purpose & Format |
| --- | --- | --- |
| **1. Character Sprites (`.gif` / `.png` / `.webp`)** | Optional (procedural fallback built in) | Animated talking/action poses plus closed-mouth `*_idle` companion GIFs (21 poses per character: `idle`, `talking`, `point`/`point_idle`, `desk_slam`/`desk_slam_idle`, `smug`/`smug_idle`, `sweat`/`sweat_idle`, `confident`/`confident_idle`, `paper`/`paper_idle`, `thinking`/`thinking_idle`, `gavel`/`gavel_idle`, plus one-shots `damaged`, `shocked`, `breakdown`). Supports 5 base roles + 5 prosecutors + 5 witnesses. |
| **2. Courtroom Backgrounds & Foreground Benches (`.png` / `.webp`)** | Optional (procedural fallback built in) | 16:9 walls (`defense`, `prosecution`, `judge`, `witness`, `counsel`, `wide`, `gavel_closeup`, `evidence`, `pan_strip`) and **transparent foreground oak desks** (`bench_defense`, `bench_prosecution`, `bench_judge`, `bench_witness`, `bench_counsel`) that sandwich character sprites naturally behind the bench. |
| **3. Callout & Verdict Overlays (`.png` / `.gif`)** | Optional (CSS starbursts & stamps built in) | `objection`, `hold_it`, `take_that`, `witness_testimony`, `cross_examination`, `testimony_badge`, `not_word`, `guilty_word`, `continuance`, `speedlines`, `gavel_impact`. |
| **4. Courtroom SFX & Character Voice Clips (`.mp3` / `.ogg` / `.wav` / `.m4a`)** | Optional (42 WebAudio synth cues built in) | Mechanical SFX (Court-Records names like `sfx-deskslam`, `sfx-gavel`, `sfx-blipmale`, `sfx-selectjingle` map automatically) and per-character voice clips (`objection_defender`, `objection_edgeworth`, `hold_it_franziska`, `take_that_godot`, etc.). Missing character voices fall back to a pitch-tuned **non-voice** WebAudio sting so one character's voice never plays for another. |
| **5. Courtroom OST / BGM Tracks (`.mp3` / `.ogg` / `.wav` / `.m4a`)** | Optional (12 procedural BGM tracks built in) | Up to 12 tracks covering the escalation staircase (`Lobby`, `Court`, `Moderato`, `Allegro`, `Objection!`, `Suspense`, `Announce the Truth`, `Pursuit ~ Cornered`, `Pursuit ~ Cornered (Variation)`, `Reminiscence`, `Won the Lawsuit!`). Standard OST filenames are matched automatically, RMS-leveled, and seamlessly looped. |
| **6. Your Case Script / App Data** | **Yes** (for your own app) | The trials, diffs, incidents, or interactive cases you want to stage — compiled into the JSON beat contract in [`references/choreography-and-audio.md`](references/choreography-and-audio.md) — plus an optional backend endpoint if you want drag-and-drop `.zip` pack uploads. |

> **Security rule for custom asset packs:** Package your local assets into a `.zip` matching [`references/asset-pack-spec.md`](references/asset-pack-spec.md) (Schema v4, 396 slots). Never include `.svg` files in uploaded packs — only `.png`, `.webp`, `.gif`, `.jpg`, `.jpeg` and `.mp3`, `.ogg`, `.wav`, `.m4a`.

---

## Live Local Preview

```bash
python3 -m http.server 8787 --bind 127.0.0.1
```

Then open [http://127.0.0.1:8787/assets/showcase.html](http://127.0.0.1:8787/assets/showcase.html).

## Install as an AI Agent Skill

Clone this repository into your agent's skills directory (works with Antigravity, Claude Code, Codex, and any Agent Skills-compatible client):

```bash
git clone https://github.com/legitaxes/ace-attorney-ui.git ~/.agents/skills/ace-attorney-ui
```

Once installed, ask your agent to *"build an Ace Attorney courtroom theater for code reviews"* or *"add a Phoenix Wright cross-examination UI with desk slams and WebAudio SFX"* and it will load `SKILL.md`, the references, and the drop-in runtime files.

## Quick Web Integration

```html
<link rel="stylesheet" href="./references/tokens.css" />
<link rel="stylesheet" href="./references/components.css" />

<script type="module">
  import { CourtroomAudio } from "./assets/aa-audio.js";

  const audio = new CourtroomAudio();
  // Optional: layer in your own local audio pack slots
  // audio.setManifestAudio({ desk_slam: "/assets/sfx/desk_slam.mp3", bgm_objection: "/assets/bgm/Objection! 2001.mp3" });

  await audio.unlock();
  audio.setBgmTrack("bgm_moderato");
  // Power-play desk slam: hard-stop music (20ms) + slam SFX
  audio.stopBgm();
  audio.playSfx("desk_slam");
</script>
```

## Repository Structure

```text
ace-attorney-ui/
├── SKILL.md                           # AI agent skill instructions (Schema v4)
├── README.md                          # Overview, demo, prerequisites & quick start
├── LICENSE                            # MIT License
├── docs/
│   ├── demo.gif                       # Inline animated courtroom showcase preview
│   ├── demo.mp4                       # High-res H.264 showcase video (1080x680)
│   └── preview-courtroom.png          # Static courtroom screenshot
├── references/
│   ├── tokens.css                     # Palette, 5 ink colors, reticles & keyframes
│   ├── components.css                 # 6-layer stage, HUD, Court Record & Case Select Hub
│   ├── choreography-and-audio.md      # 7-stage arc, Desk Slam playbook, sprite & audio specs
│   ├── dialogue-craft.md              # Cast voices, chemistry, climax & anti-slop rules
│   └── asset-pack-spec.md             # 396-slot Schema v4 ZIP pack & zero-XSS spec
└── assets/
    ├── aa-audio.js                    # Zero-dependency 42-SFX / 12-BGM WebAudio engine
    ├── showcase.html                  # Strict-CSP interactive courtroom playground
    ├── showcase.css                   # Showcase shell styles
    └── showcase.js                    # Mini-trial player, procedural renderer & soundboard
```

## License & Disclaimer

- All code, CSS, documentation, procedural WebAudio synths, and showcase scripts are released under the **MIT License** (see [LICENSE](LICENSE)).
- *Phoenix Wright: Ace Attorney* is a trademark of Capcom Co., Ltd. This is an unaffiliated fan-made UI kit, audio engine, and AI agent skill containing zero copyrighted Capcom art or audio files.
