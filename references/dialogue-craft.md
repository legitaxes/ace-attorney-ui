# Ace Attorney Trilogy — Dialogue Craft & Courtroom Flow Reference

Canonical writing craft, inner-monologue cadence, dramatic escalation, and exact courtroom beat choreography distilled directly from **Phoenix Wright: Ace Attorney** Case 1 (*The First Turnabout*, non-tutorial trial sequence).

Use this guide alongside `references/choreography-and-audio.md` when authoring screenplay compilers, template scripts, or LLM dialogue-polish prompts.

---

## 1. Courtroom Opening Rhythm (Act 1)

Case 1 opens with crisp, procedural dignity before any fireworks begin. Follow this exact order of benches:

1. **Black-Screen Intro Stamp (`intro_stamp`):** 3 centered green lines (`Date & Time` / `District Court` / `Courtroom No. X`), `hide_nameplate: true`, `typewriter` SFX, silence.
2. **Wide Establishing Shot + Single Gavel:** Crowd murmur (`gallery_murmur`) cut cleanly by a silent single Judge gavel cutaway (`camera: "gavel"`, `sfx: "gavel"`, `hide_dialogue_box: true`). Never play `"Order! Order! Order in the court!"` or `gavel_triple` at the start of a trial.
3. **Judge Call to Order:** Short, formal — `"Court is now in session for the trial of <subject>."`
4. **Prosecution Ready FIRST, Defense Ready SECOND:**
   - Prosecutor: `"The prosecution is ready, Your Honor."` (brisk, composed, no catchphrase spam yet).
   - Defense: `"The defense is ready, Your Honor."` (composed Trilogy veteran readiness — remember Case 1 was Phoenix's very first day as a rookie; use Case 1 for **courtroom structure**, NOT day-1 nervous Phoenix!).
5. **Opening Exhibit Admission (BEFORE Witness Testimony):**
   - Judge asks Prosecution to explain the core charge or artifact.
   - Prosecutor briefly presents the foundational exhibit (diff, config, murder weapon).
   - Judge accepts it (`"I see... The court accepts it into evidence."`) -> `<Item> added to the Court Record.` (`evidence_added: true`).
6. **Call First Witness:**
   - Judge: `"Mr. <Prosecutor>, the prosecution may call its first witness."`
   - Prosecutor introduces the witness's role in one crisp line and summons them to the stand.

> **Anti-pattern:** Never waste Co-Counsel's (Mia's) signature `"Turn your thinking around!"` line in Act 1 before anything has gone wrong. Save Mia's big intervention for the Act 3–4 Turnaround climax.

---

## 2. Phoenix Wright's Trilogy Personality & Inner Monologue Cadence (`text_style: "thought"`)

**Important distinction:** Case 1 (*The First Turnabout*) defines the canonical **courtroom structure**, NOT Phoenix's general personality (Case 1 was literally his first morning as a rookie). Across the Ace Attorney Trilogy, Phoenix is a **seasoned, sharp-eyed, dryly sarcastic veteran** who is:
- **Composed & bold aloud** (`"The defense is ready, Your Honor."`, stubbornly refusing to back down).
- **Deadpan, snarky & wryly exasperated inside `(parenthesized inner thoughts)`**, roasting pompous prosecutors and eccentric witnesses in short 20–55 char reactions.
- **A fearless high-stakes bluffer under pressure** — bluffing first to trap lying witnesses and only breaking into real `sweat` / panic when genuinely cornered by an airtight loophole or damage hit (NEVER nervous at the start of court!).

### Canonical Cadence Patterns

| Beat Moment | Target Length | Canonical Trilogy Phoenix Examples |
|---|---|---|
| **Opening deadpan undercut** | 25–55 chars | `(Great. Edgeworth is already doing his smug routine.)` · `(Oh good. She brought the whip to a code review.)` |
| **Post-testimony read** | 30–55 chars | `(That story has more holes than a bad firewall.)` · `(Tough room. Time to bluff first and ask questions later.)` |
| **Prosecutor shields witness** | 30–55 chars | `(Hmm... why did he cut him off so fast?)` |
| **Spotting a contradiction** | 25–50 chars | `(Gotcha! That line doesn't match the file!)` |
| **Cornered trap (genuine crisis)** | 40–65 chars | `(Tch... he actually has a point. Don't fold now!)` |
| **Pre-climax eureka & closer** | 30–60 chars | `(Wait a second... I've been looking at this backwards!)` · `(And that's checkmate. Not bad for a last-second bluff.)` |

### Extended Pursuit Climax Rule
When *Pursuit ~ Cornered* (`bgm_pursuit`) and *Pursuit ~ Cornered (Variation)* (`bgm_pursuit_var`) kick in during the final Turnabout, give EACH track **5–6+ back-and-forth boss-fight beats** (Phoenix pressing the logic -> witness flinching -> prosecutor desperate desk-slam -> Judge leaning in -> `TAKE THAT!` hard-stop -> `bgm_pursuit_var` roaring through Phoenix's knockout, prosecutor recoil, deadpan closer, and witness breakdown) so the signature climax music actually plays long enough to hit full adrenaline!

### Rules for Writing Inner Monologue
- **React, don't narrate procedures:** Never write `"(Stay sharp... check every single claim against the actual files.)"` three times in a row. React to *what was just said* on the previous beat.
- **Keep 70%+ of thoughts under 55 characters:** Short reactions hit faster and preserve comedic and dramatic timing.
- **Mixed thought + speech is authentic** when transitioning back to court:
  - `"(I guess that would look fatal to anyone...) Very well, what happened next?"`
  - `"(This is it... All or nothing!) Yes, Your Honor. I have the evidence!"`
  *(If the UI styles `thought` per-beat, emit the short blue thought beat immediately before the white spoken beat.)*

---

## 3. Multi-Stage Testimony & Cross-Examination Loop (Acts 2–3)

### 3.1 Witness Testimony (`text_style: "testimony"`)
- **4–6 short, punchy 1-sentence green statements** (45–85 chars each) building a clear story from setup -> key detail -> **confident/smug capper** (`"The man who ran was, without a doubt, the defendant sitting right over there."`).
- **Strictly read-only first pass (`cross_exam_active: false`):** During initial Witness Testimony, the player **cannot** Press (`[Q]`), Present Evidence (`[Tab]` / Court Record Present), or step backward (`<<`) — they must hear the entire testimony first. Only forward `>>` advance and `[Esc] Record` (inspection only) are available until the Judge cues Cross-Examination.
- **Post-Testimony Exit Fade & Beat (`transition_fade: true`, white text, `testimony_badge: false`, `bgm: "stop"`):**
  0. Right after the final green testimony statement finishes, hide the dialogue box, cut `bgm_moderato` (`bgm: "stop"`), fade the full courtroom viewport briefly to black (`~240ms` out → `100ms` dark scene swap → `240ms` fade in), and only begin typing the Judge's line once the fade-in completes.
  1. Judge asks one dry, practical follow-up question (`"Incidentally, why wasn't the phone working?"`).
  2. Prosecutor smoothly covers the gap and optionally admits a supporting exhibit (`<Exhibit> added to the Court Record.`).
  3. Phoenix drops a 1-line reactive thought (`(Oh boy. This is so not looking good.)`).
  4. Judge cues Cross-Examination (`"You may begin your cross-examination."`) -> Phoenix answers crisply (`"Yes! Er... yes, Your Honor?"` / `"I've got this one."` / `"Gladly."`).

### 3.2 Cross-Examination Beats — Vary the Choreography!
Do **not** run the exact same 10-beat Press -> Object -> Amend template on every single statement. Case 1 achieves momentum by varying four distinct courtroom exchanges:

1. **Press -> Evasion -> Prosecutor Shielding -> Phoenix Suspicion:**
   - Phoenix: `HOLD IT!` + pointed question.
   - Witness squirms/rationalizes (`"Well, the door was half-open, you see..."`).
   - **Prosecutor shields smoothly** (often *without* an `OBJECTION!` callout — calm, smug redirection): `"Truer words have never been spoken! Anyone would look inside!"` / `"And the phone wasn't working, correct? What happened next?"`.
   - Phoenix blue thought: `(Hmm... why did he cut him off so quickly?)`.
2. **Contradiction Strike (`OBJECTION!`) -> Witness Stammer -> Prosecutor Trivialization:**
   - Phoenix presents evidence (`OBJECTION!`, `bgm: "stop"`): states the exact clash cleanly in 1–2 beats (`"Your statement directly contradicts the report. How do you explain this gap?"`).
   - Witness stammers: `"!!! Oh, that! Oh, er..."` or `"Gah!!! I... well... urk!"`.
   - Prosecutor fires a counter-`OBJECTION!` trying to minimize or explain it away: `"This is trivial! The witness merely forgot..."` or `"As the witness stated, this statue is indeed a clock..."`.
3. **Forced Revision & Escalating Judge Reprimand:**
   - Witness scrambles to revise (`"Wait! I remember now!"`).
   - **First revision:** Judge skeptical (`"After his testimony, I find that hard to believe. Would you care to testify again?"`) or orders an amendment (`testimony_amended: true`).
   - **Second+ revision:** Judge escalates to the signature credibility rebuke: `"These constant corrections are harming your credibility. That, and you seem rather... distraught."`
   - Never reuse the exact same verbatim `"Hmm... Witness, please add that statement to your testimony!"` across every issue.
4. **Escalating Witness Breakdown Curve (across the trial):**
   - **Early catch:** Flustered evasion (`"I... er... well, I... Gee, that's a really good question!"`).
   - **Mid catch:** Sweating panic (`"Gah!!! I... well... urk!"` -> `"Aah! W-wait! I remember now!"`).
   - **Late catch:** Defensive lash-out (`"Whaa!? Y-you with your 'objections,' and your 'evidence'..."` -> `"Ngh... grrrah!"`).
   - **Final knockout:** Total speechless collapse (`"Ngh! ...!"`) -> Crowd goes wild (`camera: "wide"`, `sfx: "gallery_murmur"`, `loop_sfx: true`, `hide_dialogue_box: true`) -> 3x gavel cutaway (`camera: "gavel"`, `sfx: "gavel_triple"`, `hide_dialogue_box: true`) -> Judge at bench (`"Order! Order! Order in the court!"`).

---

## 4. The Signature Peak: "Cornered" Loophole -> Mia Turnaround -> Final `TAKE THAT!`

The defining Ace Attorney catharsis happens right when Phoenix seems to have won, gets blindsided by a devastating loophole, and is rescued by a reframing insight before delivering the decisive `TAKE THAT!`.

### Canonical 6-Beat Turnaround Choreography

1. **False Victory & Counter-Loophole (`bgm: "stop"` -> `bgm_suspense`):**
   - Phoenix lands a strong point -> Witness/Prosecutor smirks and springs a trap: `"Hah! Hah hah! You forgot one thing! How do you prove...?"`
   - Phoenix blue thought: `(Uh oh... What's he talking about now...?)` -> `...! (He's right! Dammit! I was so close!)`
2. **Brink of Defeat:**
   - Judge: `"Mr. Wright? It seems you lack the critical evidence. Unfortunately, this ends the cross-examination."`
   - Witness gloats; Phoenix despairs in blue thought: `(Grr! I almost had him! There's nothing I can do about it now...)`
3. **Mia's Intervention (`camera: "counsel"`):**
   - Mia cuts in: `"Not so fast!"` -> `"Don't throw this away! Try thinking out of the box! Turn your thinking around!"`
   - She reframes the question from cause-to-effect (`"Don't doubt the symptom... ask WHY it happened!"`).
4. **Phoenix Eureka (`sfx: "realization"`):**
   - Phoenix: `"...Wait! Maybe I CAN prove it!"`
   - Judge gives one final chance: `"Well, Mr. Wright? Have you found evidence to support this claim?"`
   - Phoenix thought: `(This is it... All or nothing!)`
5. **Decisive `TAKE THAT!` Evidence Slam (`bgm: "stop"` -> `bgm_pursuit`):**
   - **Reserve `TAKE THAT!` for this climactic knockout blow** (use `HOLD IT!` for presses and `OBJECTION!` for mid-trial contradictions so `TAKE THAT!` retains peak impact).
   - Phoenix delivers the clean, devastating synthesis + one crisp closer (`"Proof enough for you?"`).
6. **Collapse, Crowd Uproar & Triple Gavel:**
   - Witness breaks down (`"Ngh! ...!"` / breakdown sprite + `damage`).
   - Crowd goes wild (`camera: "wide"`, `sfx: "gallery_murmur"`, `loop_sfx: true`, `bgm: "stop"`, `hide_dialogue_box: true`).
   - Judge bangs gavel 3x (`camera: "gavel"`, `sfx: "gavel_triple"`, `hide_dialogue_box: true`), immediately silencing the gallery.
   - Cut to Judge sternly at bench (`camera: "judge"`, `pose: "gavel"`): `"Order! Order! Order in the court!"`

*(For guilty / blocked trials where the defense truly loses on verified defects, mirror the tension: Phoenix tries a last-ditch plea or Mia warns him the evidence is airtight, Prosecutor lands the final `OBJECTION!`/`TAKE THAT!` sealing the case, and Phoenix concedes with a grim `(Dammit... the evidence is airtight. We can't ship this.)`.)*

---

## 5. Exact Verdict Cadence (Act 4)

Case 1's ending breathes for 4–6 quiet, dignified beats after the breakdown before the stamp slams:

1. **Judge Post-Breakdown Check-In (Prosecution & Defense):**
   - Judge: `"Well... This case has certainly turned out differently than we all expected. Mr. <Prosecutor>?"`
   - Prosecutor (dry, chagrined, or terse): `"The witness has... withdrawn his report, Your Honor."` *(or on `GUILTY`: `"The record speaks for itself, Your Honor."`)*
   - Judge: `"Very well. Mr. Wright?"` -> Phoenix: `"Yes, Your Honor."`
   - Judge delivers one brief dry remark (impressed on `NOT GUILTY`, stern but fair on `GUILTY`/`CONTINUANCE`).
2. **Canonical Pre-Stamp Lead-In (NO verdict word in spoken text!):**
   - `NOT GUILTY`: `"At this point, this is only a formality, but... This court finds the <target>..."`
   - `GUILTY` / `CONTINUANCE`: `"The evidence is clear. This court finds the <target>..."`
3. **Silent Single Gavel Cutaway (`camera: "gavel"`, `hide_dialogue_box: true`, `sfx: "gavel"`).**
4. **Pure Silent Verdict Stamp (`verdict_slam_parts`, `hide_dialogue_box: true`, `text: ""`):**
   - Giant `"Not"` / `"Guilty"` (or `"Guilty"` / `"Continuance"`) slams with **zero** dialogue box or Judge text.
5. **Exact Adjournment Line (after stamp completes):**
   - `NOT GUILTY` (`camera: "wide"`, `confetti: true`, `bgm: "bgm_verdict"`): `"And with that... This court is adjourned."`
   - `GUILTY` / `CONTINUANCE` (`camera: "judge"`, `bgm: "stop"`): `"And with that... This court is adjourned."` *(Keep it classic and dignified; avoid corporate CI/CD phrasing like `"Fix those verified issues before deploying."`)*

---

## 6. Voice, Diction & Anti-Slop Guardrails

| Craft Dimension | Do (Authentic Capcom Feel) | Don't (Robotic / AI Slop) |
|---|---|---|
| **Punctuation** | Commas, periods, ellipses (`...`), `!`, `!?` | Em-dashes (`—`) or en-dashes (`–`) anywhere |
| **Stammers & interjections** | `"Y-Yes, Your Honor."`, `"I... er... well..."`, `"W-W-What!?"`, `"O-order!"`, `"Gah!!!"`, `"Ack!"` | Clean corporate prose when a witness is panicking |
| **Catchphrase restraint** | Use each character's signature catchphrase **1–2 times max** per trial (at high-impact moments) | Prefixing every single line with `"Foolish fool!"`, `"Ho ho ho!"`, or `", pal!"` |
| **Judge personality** | Dignified, slightly literal, dryly humorous (`"That certainly is a strange way to announce the time."`, `"These constant corrections are harming your credibility."`) | Sounding only like a rubber-stamp `"Sustained! / Overruled!"` bot |
| **Technical facts in speech** | Conversational & concrete: `"line 42 of compose.yaml"`, `"that timeout is missing"`, `"the lock is already right there"` | Jargon dumps: `"Evidence Gate"`, `"verified issues"`, `"warrants tightening"`, `"block the release"`, `"cleared to deploy"`, `"isolated snapshot"` |
| **Beat length** | 1–2 crisp sentences (`<= 92` chars); reactive thoughts `20–55` chars | Truncated clauses, run-on explanations, or unclosed `(` |

---

## 7. Character Roster Rules, Cast Pairing Chemistry & Music-Aware Tempo

### 7.1 Prosecutor Name-Addressing Rules & Tactical Habits
| Prosecutor | Addresses Phoenix As | Tactical Habit | Pressure Tell | Catchphrase Cap (`<= 2`/trial) |
|---|---|---|---|---|
| **Miles Edgeworth** | `"Wright"` | Cold timeline dissection, smooth witness shielding, clinical trivialization | Clipped `"Tch...!"` when logic turns | `"update the audit report"` |
| **Franziska von Karma** | **Always** `"Phoenix Wright"` (never bare `"Wright"`) | Imperious bench commands, forces witness speed, refuses to concede | Sharp snap & whip-cracking scowl | `"Foolish fool!"`, `"a von Karma"` |
| **Manfred von Karma** | Rarely/never uses Phoenix's name | Authoritarian shutdowns (`"Silence!"`, `"Enough!"`) browbeating Judge & witness | Rigid stillness erupting into `"Silence!"` | `"40-year record"`, `"Foolish, foolish!"` |
| **Winston Payne** | Patronizing early (`"rookie"`) | Smug early (`confident` pose), hides behind witness certainty | Fast sweating & stammering (`"G-gah!"`, `"Urk!"`) on 1st overturn | `"Ho ho ho!"`, `"rookie"` |
| **Godot** | **Always** `"Trite"` (or omits; never `"Wright"`) | Dry, unflappable counter-bluffs and cool skepticism | Visor stays calm as barbs sharpen | Coffee metaphors (`dark roast`, `blend`, `moonless night`) — keep other lines coffee-free |

### 7.2 Witness Confidence-to-Collapse Curves
- **Detective Gumshoe:** Earnest pride in notepad -> flipping smudged pages -> fretting over salary cuts (`pal` / `salary` `<= 2`).
- **Larry Butz:** Cocky bravado (`"I saw it with my own eyes!"`) -> frantic loud excuses -> tearful melodrama (`Nick` / `the Butz` `<= 2`).
- **Lotta Hart:** Loud Southern camera hustle (`ain't`, `y'all`, `tellin' me`) -> squinting at blurry contact sheets -> indignant explosion (`scoop` `<= 2`).
- **Maggey Byrde:** Brisk polite patrol posture (`sir`) -> upside-down clipboard guessing -> bad-luck meltdown (`Error! Error!` `<= 2`).
- **Marvin Grossberg:** Booming veteran bluster (`Ahem!`, `young man`) -> fogged spectacles skipping footnotes -> dramatic dignity collapse (`Gwahahaha!`, `days of my youth`, `hemorrhoids` `<= 2`).

### 7.3 Cast Pairing Dynamics (Chemistry)
- **Edgeworth + Gumshoe:** Icy exasperation at smudged notes vs desperate eagerness to protect his salary.
- **Franziska + Gumshoe:** Imperious impatience vs flinching haste.
- **Franziska + Larry:** Zero tolerance for loud theatrics vs rambling panic.
- **Manfred + Gumshoe:** Freezing authoritarian commands vs stiff dread.
- **Phoenix + Larry:** Lifelong friends with zero illusions — deadpan thoughts roasting Larry's hasty skimming.
- **Phoenix + Grossberg:** Dry familiarity from Mia's old office waiting for Grossberg to skip the footnotes.
- **Phoenix + Godot:** Prickly rivalry (`"Trite"` vs Phoenix's dry commentary on Godot's coffee habit).

### 7.4 `active_bgm` Tempo Pacing Targets
Track `active_bgm` across every beat (resetting to `"silence"` on `bgm: "stop"`) and match line rhythm to the active track:
- **`bgm_pursuit` / `bgm_pursuit_var`:** Punchy, relentless, high-momentum lines (**40–72 chars target**) across `>= 5` beats before `TAKE THAT!` and `>= 5` beats after.
- **`bgm_suspense`:** Clipped, tense, cornered beats with tight pressure.
- **`bgm_truth`:** Clear, incisive, reframing statements exposing the core contradiction.
- **`bgm_moderato` / `bgm_allegro`:** Crisp, inspectable single-claim testimony & press exchanges.

### 7.5 Desk Slam vs. Point Physical Direction (Dialogue-Level Rules)
Pair physical poses with the exact emotional function of the line — never decorate routine speech with `desk_slam`:
- **Use `desk_slam` (+ `sfx: "desk_slam"`, `shake: true`) for:**
  - **Floor-stealing interruptions & loophole traps** (`"Not so fast!"`, `"Silence! Broken code has no right to breathe in my courtroom!"`), often with `bgm: "stop"` + whip-pan.
  - **Seizing momentum right after breaking a contradiction** (`"Your own report contradicts the file!"`), launching `bgm_objection` or `bgm_pursuit`.
  - **Urgent high-stakes presses & desperate Pursuit pushback** (`"Wait a second! Did you read the rest of the file?"`, `"Impossible! That proves nothing!"`).
  - **Setup beat of a 1-2 punch:** Beat 1 `desk_slam` (plant hands on oak bench) → Beat 2 `point` (thrust finger forward on the exact contradiction).
- **Use `point` (NOT `desk_slam`) for:** Decisive `OBJECTION!` / `TAKE THAT!` accusing finger thrusts and smoking-gun evidence presentations.
- **NEVER use `desk_slam` for:** Act 1 readiness lines, `(thought)` inner monologues, two consecutive beats by the same speaker, Witness lines, Judge rulings (use `gavel` cutaway + `gavel`/`gavel_triple`), or Co-Counsel whispers. Keep a full trial to **3–6 well-spaced desk slams**.
