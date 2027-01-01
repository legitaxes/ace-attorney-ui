# Ace Attorney Trilogy Courtroom UI (`ace-attorney-ui`)

AI agent skill, strict-CSP CSS kit, WebAudio SFX/BGM engine, and 396-slot asset-pack spec for **Phoenix Wright: Ace Attorney Trilogy (PC Remastered)** courtroom UIs. Courtroom-only (no Investigation mode).

https://github.com/user-attachments/assets/716f3b56-9edd-4d28-ab0e-1e44844c9804

## Install as an AI Agent Skill

```bash
git clone https://github.com/legitaxes/ace-attorney-ui.git ~/.agents/skills/ace-attorney-ui
```

## Local Preview

```bash
python3 -m http.server 8787 --bind 127.0.0.1
```

Open [http://127.0.0.1:8787/assets/showcase.html](http://127.0.0.1:8787/assets/showcase.html).

## Included

- **6-layer 16:9 stage & HUD** (`references/tokens.css`, `references/components.css`) — 7 camera angles, oak-bench sprite sandwiching, whip-pans, Witness Testimony exit fade, 4-frame stitched gavel cutaway (zero cartoon placeholder FX), 5 ink colors, `Testimony` pill, 10-segment Penalty Gauge, opposite-side Evidence Popup + top-left Added Exhibit card, spiky callout starbursts, two-beat Verdict slam, 8-slot Court Record modal, and auto-cropped unique-cast Case Select Hub.
- **Choreography & dialogue rules** (`references/choreography-and-audio.md`, `references/dialogue-craft.md`) — 7-stage trial arc, single gavel opening & verdict, 3-beat `crowd roar → 3× gavel → "Order!"` uproar sequence, 6 desk-slam triggers + anti-spam rules, Witness Testimony Press/Present lock, 21-pose `*_idle` mouth-stop + safe `blob:` frame-0 GIF replay, and cast voice rules (5 prosecutors, 5 witnesses).
- **Zero-dependency WebAudio engine** (`assets/aa-audio.js`) — 42 SFX synths, critical SFX preloading + fetch-drift lockstep (`0s, 0.34s, 0.68s` triple gavel), strict character voice isolation, 12 procedural BGM tracks, RMS loudness leveling, seamless loop trimming/crossfading, and `20ms` hard stops.
- **Strict-CSP showcase** (`assets/showcase.html`) — 12-beat mini-trial, Desk Slam / Callout / Verdict triggers, Court Record modal, Case Select Hub, and SFX/BGM soundboards.

## What You Need to Bring

This repo ships zero copyrighted Capcom media. Procedural visuals and WebAudio synths work out of the box; drop in a `.zip` pack matching [`references/asset-pack-spec.md`](references/asset-pack-spec.md) to upgrade:

| Asset | Format | Slots |
| --- | --- | --- |
| **Character sprites** (talking + `*_idle` + one-shots) | `.gif`, `.png`, `.webp` | 5 base + 5 prosecutors + 5 witnesses × 21 poses |
| **Backgrounds & foreground benches** (`bench_*`) | `.png`, `.webp` | 9 walls/backdrops + 5 transparent oak desks |
| **Callout & verdict overlays** (optional) | `.png`, `.gif` | 13 overlays (`objection`, `hold_it`, `take_that`, stamps) |
| **SFX & per-character voice clips** | `.mp3`, `.ogg`, `.wav`, `.m4a` | 42 slots (Court-Records names supported; voices never cross-fallback) |
| **OST / BGM tracks** | `.mp3`, `.ogg`, `.wav`, `.m4a` | 12 tracks (auto-matched, RMS-leveled, seamlessly looped) |
| **Your case data / app wiring** | JSON beats | Trial script compiled to the beat schema in `choreography-and-audio.md` |

> Never include `.svg` files in uploaded asset packs (blocked for strict XSS safety).

## Quick Integration

```html
<link rel="stylesheet" href="./references/tokens.css" />
<link rel="stylesheet" href="./references/components.css" />

<script type="module">
  import { CourtroomAudio } from "./assets/aa-audio.js";

  const audio = new CourtroomAudio();
  // Optional custom pack slots:
  // audio.setManifestAudio({ desk_slam: "/sfx/desk_slam.mp3", bgm_objection: "/bgm/Objection! 2001.mp3" });
  await audio.unlock();
  audio.setBgmTrack("bgm_moderato");
  audio.stopBgm();
  audio.playSfx("desk_slam");
</script>
```

## Structure

```text
ace-attorney-ui/
├── SKILL.md                           # Agent skill instructions (Schema v4)
├── README.md                          # Overview & quick start
├── LICENSE                            # MIT License
├── docs/                              # Demo video (MP4) & screenshot
├── references/
│   ├── tokens.css                     # Palette, ink colors, reticles & keyframes
│   ├── components.css                 # Stage, HUD, Court Record & Case Select Hub
│   ├── choreography-and-audio.md      # Trial arc, desk slams, sprite & audio specs
│   ├── dialogue-craft.md              # Cast voices, chemistry & climax pacing
│   └── asset-pack-spec.md             # 396-slot Schema v4 ZIP pack spec
└── assets/
    ├── aa-audio.js                    # 42-SFX / 12-BGM WebAudio engine
    └── showcase.{html,css,js}         # Strict-CSP courtroom playground
```

## License

MIT License ([LICENSE](LICENSE)). *Phoenix Wright: Ace Attorney* is a trademark of Capcom Co., Ltd.; this is an unaffiliated fan-made kit containing zero copyrighted media.
