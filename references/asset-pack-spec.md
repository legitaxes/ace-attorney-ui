# Pluggable Ace Attorney ZIP Asset-Pack Specification (Schema v4 — 396 Slots)

Drop-in ZIP convention supporting **Phoenix Wright: Ace Attorney Trilogy (PC Remastered)** and **Retro DS** packs with multi-prosecutor/witness rosters, closed-mouth `*_idle` companions, transparent foreground oak benches, Court-Records official SFX names, and strict zero-XSS upload guardrails. Missing visual or mechanical SFX slots fall back seamlessly to procedural art and `assets/aa-audio.js` WebAudio synthesis; missing character voice clips fall back strictly to non-voice WebAudio dramatic stings.

---

## 1. Complete Directory & Slot Layout (396 Total Slots)

```text
ace-attorney-trilogy-pack.zip
├── sprites/                     # Aliases: characters/, chars/, portraits/
│   ├── defender/                # Phoenix Wright (aliases: defense, phoenix, wright, naruhodo)
│   ├── prosecutor/              # Generic Prosecutor fallback (aliases: prosecution)
│   ├── judge/                   # The Judge (aliases: udgey, saibancho)
│   ├── witness/                 # Generic Witness fallback (aliases: sahwit)
│   ├── co_counsel/              # Mia Fey (aliases: cocounsel, counsel, mia, maya, fey, assistant)
│   ├── prosecutors/             # Per-prosecutor roster (also accepts sprites/<pid>/)
│   │   ├── edgeworth/           # Miles Edgeworth (aliases: edgeworth, miles, mitsurugi)
│   │   ├── payne/               # Winston Payne (aliases: payne, winston)
│   │   ├── franziska/           # Franziska von Karma (aliases: franziska, franzy)
│   │   ├── manfred/             # Manfred von Karma (aliases: manfred, karma, von_karma)
│   │   └── godot/               # Godot (aliases: godot, diego)
│   └── witnesses/               # Per-witness roster (also accepts sprites/<wid>/)
│       ├── gumshoe/             # Detective Gumshoe (aliases: gumshoe, dick)
│       ├── larry/               # Larry Butz (aliases: larry, butz)
│       ├── lotta/               # Lotta Hart (aliases: lotta, hart)
│       ├── maggey/              # Maggey Byrde (aliases: maggey, byrde)
│       └── grossberg/           # Marvin Grossberg (aliases: grossberg, marvin)
│           # 21 poses per character (13 active + 8 closed-mouth *_idle)
│           # 5 base + 5 prosecutors + 5 witnesses = 15 × 21 = 315 sprite slots:
│           ├── idle.gif              # Neutral standing / blinking (mouth closed)
│           ├── talking.gif           # Neutral mouth-flap talking
│           ├── point.gif             # Iconic finger point talking (alias: pointing, object)
│           ├── point_idle.gif        # Pointing resting/blinking (mouth closed)
│           ├── desk_slam.gif         # One-shot desk slam from frame 0 (alias: slam, desk)
│           ├── desk_slam_idle.gif    # Hands planted on desk resting/blinking (mouth closed)
│           ├── smug.gif              # Confident smirk talking (alias: smirk)
│           ├── smug_idle.gif         # Confident smirk resting/blinking (mouth closed)
│           ├── sweat.gif             # Nervous / sweating talking (aliases: sweating, nervous)
│           ├── sweat_idle.gif        # Nervous / sweating resting/blinking (mouth closed)
│           ├── confident.gif         # Grinning / badge gleam talking (aliases: grin, badge)
│           ├── confident_idle.gif    # Grinning resting/blinking (mouth closed)
│           ├── damaged.gif           # One-shot hit recoil (freezes on sibling canvas)
│           ├── gavel.gif             # Stern gavel/ruling talking (alias: bang)
│           ├── gavel_idle.gif        # Stern scowl resting/blinking (mouth closed)
│           ├── shocked.gif           # One-shot jaw-drop shock (freezes on sibling canvas)
│           ├── thinking.gif          # Hand to chin talking (aliases: think, chin)
│           ├── thinking_idle.gif     # Hand to chin resting/blinking (mouth closed)
│           ├── paper.gif             # Reading case files talking (aliases: read, document, files)
│           ├── paper_idle.gif        # Holding documents resting/blinking (mouth closed)
│           └── breakdown.gif         # One-shot dramatic collapse (freezes on sibling canvas)
├── backgrounds/                 # Aliases: bg/, bgs/, stages/ (14 slots)
│   ├── defense.png              # 16:9 Defense courtroom wall + fluted white column
│   ├── prosecution.png          # 16:9 Prosecution courtroom wall
│   ├── judge.png                # 16:9 Judge wall beneath gold Scales medallion
│   ├── witness.png              # 16:9 Witness wall flanked by brown/gold courtroom flags
│   ├── counsel.png              # 16:9 Co-Counsel 3/4 bench wall
│   ├── wide.png                 # 16:9 Full symmetric courtroom (also Case Select card backdrop)
│   ├── gavel_closeup.png        # 16:9 Wooden gavel & sounding block close-up
│   ├── bench_defense.png        # Transparent foreground HD oak defense desk (1920x240)
│   ├── bench_prosecution.png    # Transparent foreground HD oak prosecution desk (1920x240)
│   ├── bench_judge.png          # Transparent foreground HD oak judge bench (1920x270)
│   ├── bench_witness.png        # Transparent foreground HD curved witness stand (1202x221)
│   ├── bench_counsel.png        # Transparent foreground HD co-counsel desk (1363x200)
│   ├── evidence.png             # 16:9 Evidence showcase backdrop
│   └── pan_strip.png            # Wide horizontal motion-blur panorama for 260ms whip-pans
├── overlays/                    # Aliases: callouts/, banners/, stamps/, ui/ (13 slots)
│   ├── objection.png            # OBJECTION! spiky comic starburst
│   ├── hold_it.png              # HOLD IT! spiky comic starburst
│   ├── take_that.png            # TAKE THAT! spiky comic starburst
│   ├── witness_testimony.png    # Cobalt-blue two-line Witness Testimony kinetic banner
│   ├── cross_examination.png    # Red-orange two-line Cross-Examination kinetic banner
│   ├── testimony_badge.png      # Emerald slanted top-left Testimony pill
│   ├── guilty.png               # Full GUILTY stamp
│   ├── not_guilty.png           # Full NOT GUILTY stamp
│   ├── not_word.png             # Left-beat "Not" word for two-beat verdict slam
│   ├── guilty_word.png          # Right-beat "Guilty" word for two-beat verdict slam
│   ├── continuance.png          # CONTINUANCE verdict stamp
│   ├── speedlines.gif           # Optional anime speed-lines overlay
│   └── gavel_impact.png         # Deprecated/unused (gavel slams rely strictly on the 4-frame stitched strip + subtle screen shake)
├── sfx/                         # Aliases: sounds/, se/, voices/, audio/ (42 slots)
│   ├── typewriter.wav           # aliases: sfx-typewriter
│   ├── blip_male.wav            # aliases: sfx-blipmale, blipmale, male_blip
│   ├── blip_female.wav          # aliases: sfx-blipfemale, blipfemale, female_blip
│   ├── blip_judge.wav           # falls back to blip_male
│   ├── gavel.mp3                # aliases: sfx-gavel, gavel1, gavel_single (real ~0.26s wooden knock)
│   ├── gavel_triple.mp3         # Optional (omit misnamed ~0.97s gunshot sfx-gavel3.wav rips so engine cleanly repeats 3x gavel at 0s/0.34s/0.68s)
│   ├── desk_slam.mp3            # aliases: sfx-deskslam, deskslam, slam
│   ├── objection.mp3            # generic (never substituted for named character)
│   ├── hold_it.mp3              # generic (never substituted for named character)
│   ├── take_that.mp3            # generic (never substituted for named character)
│   ├── objection_{defender,prosecutor,co_counsel,edgeworth,payne,franziska,manfred,godot}.mp3
│   ├── hold_it_{defender,prosecutor,co_counsel,edgeworth,payne,franziska,manfred,godot}.mp3
│   ├── take_that_{defender,prosecutor,co_counsel,edgeworth,payne,franziska,manfred,godot}.mp3
│   ├── testimony_start.mp3      # aliases: sfx-testimony1, sfx-testimony2, testimony_chime
│   ├── evidence_present.mp3     # aliases: sfx-evidenceshoop, evidenceshoop, evidence_shoop, whoosh
│   ├── evidence_added.wav       # aliases: sfx-selectjingle, selectjingle, sfx-shing, shing, court_record_add
│   ├── realization.mp3          # aliases: sfx-realization, sfx-dramapound, dramapound, shock, ding
│   ├── damage.mp3               # aliases: sfx-damage1, sfx-damage2, sfx-badum, sfx-stab, penalty
│   ├── gallery_murmur.mp3       # aliases: sfx-gallery, sfx-galleryspeak, crowd, murmur
│   ├── verdict_slam.mp3         # aliases: sfx-verdict, verdict_boom, slam_verdict (falls back to desk_slam)
│   └── verdict_fanfare.mp3      # aliases: sfx-fanfare, sfx-applause, cheer, applause
└── bgm/                         # Aliases: music/, ost/, tracks/ (12 slots)
    ├── bgm_lobby.mp3            # Defendant Lobby ~ So It Begins
    ├── bgm_court.mp3            # Court is Now in Session / Trial
    ├── bgm_cross_exam.mp3       # Cross-Examination fallback (cross-pairs w/ bgm_moderato)
    ├── bgm_moderato.mp3         # Cross-Examination ~ Moderato 2001
    ├── bgm_allegro.mp3          # Cross-Examination ~ Allegro 2001
    ├── bgm_objection.mp3        # Phoenix Wright ~ Objection! 2001
    ├── bgm_pursuit.mp3          # Pursuit ~ Cornered 2001
    ├── bgm_pursuit_var.mp3      # Pursuit ~ Cornered (Variation) (falls back to bgm_pursuit)
    ├── bgm_suspense.mp3         # Suspense
    ├── bgm_truth.mp3            # Announce the Truth 2001
    ├── bgm_reminiscence.mp3     # Reminiscence ~ Class Trial
    └── bgm_verdict.mp3          # Won the Lawsuit! ~ First Victory
```

---

## 2. Sprite Fallback Chains & Fuzzy Filename Matching

### Sprite Resolution Order
- **Prosecutor:** `prosecutors[pid][pose]` → `prosecutors[pid].idle` → `characters.prosecutor[pose]` → procedural renderer.
- **Witness:** `witnesses[wid][pose]` → `witnesses[wid].idle` → `characters.witness[pose]` → procedural renderer.
- **Wrapper folder tolerance:** Automatically strip a single top-level wrapper folder inside the `.zip` (e.g., `PWAA-Trilogy-Pack/bgm/...`).

### Smart OST & Voice Filename Mapping
- **In `bgm/`:**
  - `moderato` → `bgm_moderato` · `allegro` → `bgm_allegro`
  - `pursuit` / `cornered` + `variation` / `var` → `bgm_pursuit_var`; otherwise → `bgm_pursuit`
  - `truth` / `announce` → `bgm_truth` · `reminiscence` / `heartbroken` → `bgm_reminiscence`
  - `suspense` → `bgm_suspense` · `objection` → `bgm_objection`
  - `won` / `victory` / `lawsuit` → `bgm_verdict` · `lobby` / `prelude` → `bgm_lobby`
  - `court` / `trial` / `session` → `bgm_court`
- **In `sfx/` (strict character attribution):**
  - Match character token (`phoenix`/`wright`/`defender`, `mia`/`maya`/`co_counsel`, `edgeworth`/`miles`, `payne`/`winston`, `franziska`/`franzy`, `manfred`/`karma`, `godot`/`diego`) + callout token (`objection`/`igiari`, `hold_it`/`matta`, `take_that`/`kurae`) → `<callout>_<character>`.
  - Recognize Court-Records prefixes (`sfx-blipmale`, `sfx-blipfemale`, `sfx-deskslam`, `sfx-gavel`, `sfx-gavel3`, `sfx-selectjingle`, `sfx-shing`, `sfx-evidenceshoop`, `sfx-dramapound`, `sfx-damage1`, `sfx-badum`, `sfx-stab`, `sfx-testimony1`, `sfx-galleryspeak`, `sfx-typewriter`, `sfx-verdict`, `sfx-applause`).

---

## 3. Security & Upload Guardrails (Strict Zero-XSS)

| Rule | Safe Value / Behavior |
|---|---|
| **Allowed image extensions** | `.png`, `.webp`, `.gif`, `.jpg`, `.jpeg` — **NEVER `.svg`** (blocks embedded script/event-handler XSS) |
| **Allowed audio extensions** | `.mp3`, `.ogg`, `.wav`, `.m4a` |
| **Archive limits** | Max ZIP `250 MiB`, max single file `30 MiB`, max total extracted `400 MiB`, max file count `1000` |
| **Safe filename chars** | Letters, digits, spaces, and `._-~()' !&,+#@` (supports `Cross-Examination ~ Moderato 2001.mp3`, `Phoenix (Point).gif`) |
| **Strict rejections** | Any `..` or `.` path segment, leading `/`, backslashes `\`, Windows drive letters (`C:`), null bytes, ASCII control chars, or ZIP symlinks |
| **HTTP serving** | Percent-encode relative paths (`urllib.parse.quote(rel, safe="/")`) and serve static files with `X-Content-Type-Options: nosniff` |
