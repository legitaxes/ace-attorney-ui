/**
 * Ace Attorney Trilogy Courtroom Showcase Controller
 * Strict-CSP-safe (zero inline handlers, zero innerHTML, zero inline style="").
 */
import { CourtroomAudio, BGM_SLOTS } from "./aa-audio.js";

const audio = new CourtroomAudio();

const EVIDENCE_ITEMS = [
  {
    id: "ev_badge",
    icon: "BADGE",
    name: "Attorney's Badge",
    lines: ["Type: Defense Credential", "Owner: Phoenix Wright", "Proves I'm a licensed defense attorney."],
  },
  {
    id: "ev_autopsy",
    icon: "REPORT",
    name: "Updated Autopsy Report",
    lines: ["Time of Death: 4:00 PM - 5:00 PM", "Cause: Instant loss of consciousness", "Submitted by Prosecutor Edgeworth."],
  },
  {
    id: "ev_clock",
    icon: "STATUE",
    name: "The Thinker Clock",
    lines: ["Weight: Heavy brass table clock", "Quirk: Announces the time aloud", "Currently running 3 hours slow."],
  },
  {
    id: "ev_passport",
    icon: "PASSPORT",
    name: "Victim's Passport",
    lines: ["Arrival: Paris to Los Angeles", "Date: August 2 (9-hour time difference)", "Clock was still set to Paris time!"],
  },
  {
    id: "ev_diff",
    icon: "YAML",
    name: "compose.yaml (Line 42)",
    lines: ["Service: edge-tunnel", "Check: read_only + healthcheck present", "Contradicts witness claim of missing guard."],
  },
];

const DEMO_CASES = [
  {
    id: "case_1",
    title: "The First Turnabout",
    meta: "Prosecutor: Edgeworth · Witness: Gumshoe · 12 beats",
    verdict: "Not Guilty",
    pillClass: "aa-pill-not-guilty",
    prosecutor: "edgeworth",
    witness: "gumshoe",
  },
  {
    id: "case_2",
    title: "Turnabout Compose Audit",
    meta: "Prosecutor: Franziska · Witness: Larry · 18 beats",
    verdict: "Continuance",
    pillClass: "aa-pill-continuance",
    prosecutor: "franziska",
    witness: "larry",
  },
  {
    id: "case_3",
    title: "Turnabout Bad Coffee",
    meta: "Prosecutor: Godot · Witness: Lotta · 22 beats",
    verdict: "Guilty",
    pillClass: "aa-pill-guilty",
    prosecutor: "godot",
    witness: "lotta",
  },
];

const MINI_TRIAL = [
  {
    speaker: "narrator",
    nameplate: "",
    camera: "intro_black",
    pose: "idle",
    text: "August 3, 10:00 AM\nDistrict Court\nCourtroom No. 2",
    text_style: "intro_stamp",
    hide_nameplate: true,
    sfx: "typewriter",
    bgm: "stop",
  },
  {
    speaker: "narrator",
    nameplate: "",
    camera: "wide",
    pose: "idle",
    text: "Courtroom No. 2 murmurs before the gavel falls.",
    text_style: "spoken",
    hide_nameplate: true,
    loop_sfx: "gallery_murmur",
    bgm: "bgm_court",
  },
  {
    speaker: "judge",
    character_id: "judge",
    nameplate: "Judge",
    camera: "gavel",
    pose: "gavel",
    text: "",
    text_style: "spoken",
    hide_nameplate: true,
    hide_dialogue_box: true,
    shake: true,
    sfx: "gavel",
    stop_loop_sfx: true,
  },
  {
    speaker: "judge",
    character_id: "judge",
    nameplate: "Judge",
    camera: "judge",
    pose: "gavel",
    text: "Court is now in session for the trial of Turnabout Compose.",
    text_style: "spoken",
  },
  {
    speaker: "witness",
    character_id: "gumshoe",
    nameplate: "Gumshoe",
    camera: "witness",
    pose: "talking",
    text: "I checked compose.yaml at 1:00 PM sharp, pal! There was no healthcheck anywhere!",
    text_style: "testimony",
    testimony_badge: true,
    cross_exam_active: false,
    banner: "witness",
    sfx: "testimony_start",
    bgm: "bgm_moderato",
  },
  {
    speaker: "judge",
    character_id: "judge",
    nameplate: "Judge",
    camera: "judge",
    pose: "idle",
    text: "Very well, Mr. Wright. You may begin your cross-examination.",
    text_style: "spoken",
    transition_fade: true,
    testimony_badge: false,
    bgm: "stop",
  },
  {
    speaker: "defender",
    character_id: "phoenix",
    nameplate: "Phoenix",
    camera: "defense",
    pose: "thinking_idle",
    text: "(That story has more holes than a bad firewall. Time to press him!)",
    text_style: "thought",
    testimony_badge: true,
    cross_exam_active: true,
    gauge_visible: true,
    banner: "crossexam",
    sfx: "testimony_start",
    bgm: "bgm_moderato",
  },
  {
    speaker: "defender",
    character_id: "phoenix",
    nameplate: "Phoenix",
    camera: "defense",
    pose: "desk_slam",
    text: "Wait a second! Did you actually check compose.yaml, line 42 before filing that report?!",
    text_style: "spoken",
    emphasis_terms: ["compose.yaml, line 42"],
    testimony_badge: true,
    cross_exam_active: true,
    gauge_visible: true,
    transition: "pan_left",
    shake: true,
    sfx: "desk_slam",
    bgm: "bgm_objection",
  },
  {
    speaker: "prosecutor",
    character_id: "edgeworth",
    nameplate: "Edgeworth",
    camera: "prosecution",
    pose: "desk_slam",
    text: "Tch! Foolish bluff, Wright! The Updated Autopsy Report proves your timeline is off by three hours!",
    text_style: "spoken",
    emphasis_terms: ["Updated Autopsy Report", "three hours"],
    testimony_badge: true,
    cross_exam_active: true,
    gauge_visible: true,
    evidence_ref: "ev_autopsy",
    evidence_popup_side: "left",
    penalty_delta: -2,
    transition: "pan_right",
    shake: true,
    sfx: "desk_slam",
    bgm: "stop",
  },
  {
    speaker: "co_counsel",
    character_id: "mia",
    nameplate: "Mia",
    camera: "counsel",
    pose: "confident",
    text: "Don't fold now, Phoenix! Turn your thinking around and check the timezone!",
    text_style: "spoken",
    emphasis_terms: ["Turn your thinking around"],
    testimony_badge: true,
    cross_exam_active: true,
    gauge_visible: true,
    sfx: "realization",
    bgm: "bgm_truth",
  },
  {
    speaker: "defender",
    character_id: "phoenix",
    nameplate: "Phoenix",
    camera: "defense",
    pose: "point",
    text: "Your clock was still on Paris time! The Victim's Passport proves it right here!",
    text_style: "spoken",
    emphasis_terms: ["Paris time", "Victim's Passport"],
    testimony_badge: true,
    cross_exam_active: true,
    gauge_visible: true,
    callout: "TAKE THAT!",
    evidence_ref: "ev_passport",
    evidence_popup_side: "right",
    transition: "pan_left",
    shake: true,
    sfx: "take_that_defender",
    bgm: "bgm_pursuit_var",
  },
  {
    speaker: "witness",
    character_id: "gumshoe",
    nameplate: "Gumshoe",
    camera: "witness",
    pose: "breakdown",
    text: "Gah!! My salary!! I forgot to convert the timestamp, pal!!",
    text_style: "spoken",
    testimony_badge: false,
    gauge_visible: true,
    transition: "flash_white",
    shake: true,
    sfx: "damage",
  },
  {
    speaker: "narrator",
    nameplate: "",
    camera: "wide",
    pose: "idle",
    text: "",
    text_style: "spoken",
    hide_nameplate: true,
    hide_dialogue_box: true,
    loop_sfx: "gallery_murmur",
    bgm: "stop",
  },
  {
    speaker: "judge",
    character_id: "judge",
    nameplate: "Judge",
    camera: "gavel",
    pose: "gavel",
    text: "",
    text_style: "spoken",
    hide_nameplate: true,
    hide_dialogue_box: true,
    shake: true,
    sfx: "gavel_triple",
    stop_loop_sfx: true,
  },
  {
    speaker: "judge",
    character_id: "judge",
    nameplate: "Judge",
    camera: "judge",
    pose: "gavel",
    text: "Order! Order! Order in the court!",
    text_style: "spoken",
  },
  {
    speaker: "judge",
    character_id: "judge",
    nameplate: "Judge",
    camera: "wide",
    pose: "idle",
    text: "And with that... This court is adjourned.",
    text_style: "spoken",
    verdict_slam_parts: ["Not", "Guilty"],
    confetti: true,
    sfx: "gavel",
    bgm: "bgm_verdict",
  },
];

const els = {
  stage: document.getElementById("aa-stage"),
  canvas: document.getElementById("aa-stage-canvas"),
  panStrip: document.getElementById("aa-pan-strip"),
  flashVeil: document.getElementById("aa-flash-veil"),
  fadeVeil: document.getElementById("aa-fade-veil"),
  confettiLayer: document.getElementById("aa-confetti-layer"),
  testimonyBadge: document.getElementById("aa-testimony-badge"),
  penaltyGauge: document.getElementById("aa-penalty-gauge"),
  evPopup: document.getElementById("aa-evidence-popup"),
  evPopupIcon: document.getElementById("aa-ev-popup-icon"),
  evPopupTitle: document.getElementById("aa-ev-popup-title"),
  bannerOverlay: document.getElementById("aa-banner-overlay"),
  bannerText: document.getElementById("aa-banner-text"),
  calloutOverlay: document.getElementById("aa-callout-overlay"),
  calloutWord: document.getElementById("aa-callout-word"),
  verdictOverlay: document.getElementById("aa-verdict-overlay"),
  dialogueWrap: document.getElementById("aa-dialogue-wrap"),
  nameplate: document.getElementById("aa-nameplate"),
  dialogueText: document.getElementById("aa-dialogue-text"),
  keycapHud: document.getElementById("aa-keycap-hud"),
  hudPress: document.getElementById("hud-press"),
  hudPresent: document.getElementById("hud-present"),
  btnRecPresent: document.getElementById("btn-rec-present"),
  chevPrev: document.getElementById("aa-chevron-prev"),
  chevNext: document.getElementById("aa-chevron-next"),
  caseTitle: document.getElementById("aa-case-title"),
  recordModal: document.getElementById("aa-record-modal"),
  recThumb: document.getElementById("aa-rec-thumb"),
  recName: document.getElementById("aa-rec-name"),
  recLines: document.getElementById("aa-rec-lines"),
  recStrip: document.getElementById("aa-rec-strip"),
  casesHub: document.getElementById("aa-cases-hub"),
  casesGrid: document.getElementById("aa-cases-grid"),
  bgmButtons: document.getElementById("aa-bgm-buttons"),
  sfxButtons: document.getElementById("aa-sfx-buttons"),
  btnMuteSfx: document.getElementById("btn-mute-sfx"),
  btnMuteBgm: document.getElementById("btn-mute-bgm"),
};

let beatIdx = 0;
let penaltyHp = 10;
let selectedEvidenceIdx = 0;
let crossExamActive = false;
let typewriterTimer = null;
let pendingTimers = [];
let currentScene = { camera: "intro_black", speaker: "narrator", pose: "idle" };

function schedule(fn, ms) {
  const tid = setTimeout(() => {
    pendingTimers = pendingTimers.filter((id) => id !== tid);
    fn();
  }, ms);
  pendingTimers.push(tid);
  return tid;
}

function clearTimers() {
  if (typewriterTimer) {
    clearInterval(typewriterTimer);
    typewriterTimer = null;
  }
  for (const tid of pendingTimers) clearTimeout(tid);
  pendingTimers = [];
}

function buildPenaltyGauge() {
  els.penaltyGauge.replaceChildren();
  for (let i = 0; i < 10; i += 1) {
    const seg = document.createElement("span");
    seg.className = "aa-penalty-seg";
    els.penaltyGauge.appendChild(seg);
  }
}

function renderPenaltyGauge(visible, flashCount = 0) {
  els.penaltyGauge.classList.toggle("is-hidden", !visible);
  const segs = els.penaltyGauge.querySelectorAll(".aa-penalty-seg");
  segs.forEach((seg, idx) => {
    seg.classList.toggle("is-empty", idx >= penaltyHp);
    seg.classList.toggle("is-flashing", flashCount > 0 && idx >= penaltyHp - flashCount && idx < penaltyHp);
  });
}

function applyDamage(delta) {
  if (delta >= 0) return;
  const loss = Math.min(penaltyHp, Math.abs(delta));
  if (loss <= 0) return;
  renderPenaltyGauge(true, loss);
  audio.playSfx("damage");
  schedule(() => {
    penaltyHp = Math.max(0, penaltyHp - loss);
    renderPenaltyGauge(true, 0);
  }, 420);
}

function triggerFlash() {
  els.flashVeil.classList.remove("is-flashing");
  void els.flashVeil.offsetWidth;
  els.flashVeil.classList.add("is-flashing");
}

function triggerShake() {
  els.stage.classList.remove("is-shaking");
  void els.stage.offsetWidth;
  els.stage.classList.add("is-shaking");
}

function triggerPan(direction) {
  els.panStrip.classList.remove("is-pan-left", "is-pan-right");
  void els.panStrip.offsetWidth;
  els.panStrip.classList.add(direction === "pan_left" ? "is-pan-left" : "is-pan-right");
  schedule(() => {
    els.panStrip.classList.remove("is-pan-left", "is-pan-right");
  }, 280);
}

function triggerBanner(kind) {
  els.bannerOverlay.hidden = false;
  els.bannerText.className = "";
  void els.bannerText.offsetWidth;
  els.bannerText.className = kind === "crossexam" ? "aa-banner-text is-crossexam" : "aa-banner-text is-witness";
  els.bannerText.textContent = kind === "crossexam" ? "Cross-\nExamination" : "Witness\nTestimony";
  schedule(() => {
    els.bannerOverlay.hidden = true;
  }, 1350);
}

function triggerCallout(label) {
  els.calloutWord.textContent = label;
  els.calloutOverlay.hidden = false;
  triggerFlash();
  triggerShake();
  schedule(() => {
    els.calloutOverlay.hidden = true;
  }, 720);
}

function ensureConfetti() {
  if (els.confettiLayer.childElementCount > 0) return;
  const colors = ["aa-confetti-pink", "aa-confetti-yellow", "aa-confetti-cyan", "aa-confetti-green", "aa-confetti-white"];
  for (let i = 0; i < 22; i += 1) {
    const piece = document.createElement("span");
    piece.className = `aa-confetti-piece ${colors[i % colors.length]} aa-c-x${(i % 11) + 1}`;
    els.confettiLayer.appendChild(piece);
  }
}

function runVerdictSlam(parts, onComplete) {
  els.dialogueWrap.hidden = true;
  els.verdictOverlay.replaceChildren();
  els.verdictOverlay.hidden = false;
  drawStage({ camera: "gavel", speaker: "judge", pose: "gavel" });
  triggerShake();
  audio.playSfx("gavel");

  schedule(() => {
    drawStage({ camera: "judge", speaker: "judge", pose: "idle" });
    const w1 = document.createElement("span");
    w1.className = "aa-verdict-word";
    w1.textContent = parts[0];
    els.verdictOverlay.appendChild(w1);
    triggerShake();
    audio.playSfx("verdict_slam");

    if (parts[1]) {
      schedule(() => {
        const w2 = document.createElement("span");
        w2.className = "aa-verdict-word";
        w2.textContent = parts[1];
        els.verdictOverlay.appendChild(w2);
        triggerShake();
        audio.playSfx("verdict_slam");
        schedule(() => {
          els.verdictOverlay.hidden = true;
          els.dialogueWrap.hidden = false;
          if (onComplete) onComplete();
        }, 900);
      }, 550);
    } else {
      schedule(() => {
        els.verdictOverlay.hidden = true;
        els.dialogueWrap.hidden = false;
        if (onComplete) onComplete();
      }, 950);
    }
  }, 680);
}

/* ==========================================================================
   Procedural Trilogy HD Courtroom Canvas Renderer (All 7 Camera Angles)
   ========================================================================== */
function drawStage(scene, targetCanvas = els.canvas) {
  const ctx = targetCanvas.getContext("2d");
  const w = targetCanvas.width;
  const h = targetCanvas.height;
  ctx.clearRect(0, 0, w, h);

  if (scene.camera === "intro_black") {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);
    return;
  }

  if (scene.camera === "gavel") {
    // Clean dark courtroom close-up backdrop (no cartoon rays or starbursts)
    const cx = w * 0.5;
    const cy = h * 0.52;
    const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, w * 0.6);
    bgGrad.addColorStop(0, "#1d3560");
    bgGrad.addColorStop(0.55, "#0d1a34");
    bgGrad.addColorStop(1, "#060b18");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);
    // Sounding block & wooden gavel head
    ctx.fillStyle = "#6e3e1c";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 84, 150, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3a1e0a";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy - 12);
    ctx.rotate(-0.24);
    ctx.fillStyle = "#8c4d20";
    ctx.fillRect(-20, 20, 220, 26);
    ctx.fillStyle = "#5c2f10";
    ctx.fillRect(-72, -46, 132, 86);
    ctx.fillStyle = "#e6be4c";
    ctx.fillRect(-62, -46, 16, 86);
    ctx.fillRect(36, -46, 16, 86);
    ctx.restore();
    return;
  }

  // Courtroom wood-paneled wall backdrop
  const wallGrad = ctx.createLinearGradient(0, 0, 0, h);
  wallGrad.addColorStop(0, "#5e3d24");
  wallGrad.addColorStop(0.55, "#7b5232");
  wallGrad.addColorStop(1, "#3b2313");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, w, h);

  // Wall wood wainscoting vertical strips
  ctx.fillStyle = "rgba(32, 16, 6, 0.22)";
  for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 4, h);

  if (scene.camera === "wide") {
    // Symmetric Scales of Justice arch + spectator balconies + central witness stand
    ctx.fillStyle = "#2b190d";
    ctx.fillRect(0, 0, w, h * 0.28);
    ctx.fillStyle = "#4c301c";
    ctx.fillRect(w * 0.08, h * 0.28, w * 0.84, h * 0.22);
    // Gold medallion arch
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.24, 52, 0, Math.PI * 2);
    ctx.fillStyle = "#c8962e";
    ctx.fill();
    ctx.strokeStyle = "#f4d678";
    ctx.lineWidth = 4;
    ctx.stroke();
    // Defense & Prosecution benches
    ctx.fillStyle = "#8a5628";
    ctx.fillRect(w * 0.05, h * 0.62, w * 0.24, h * 0.22);
    ctx.fillRect(w * 0.71, h * 0.62, w * 0.24, h * 0.22);
    // Central witness stand + velvet ropes
    ctx.fillStyle = "#9b6432";
    ctx.fillRect(w * 0.42, h * 0.54, w * 0.16, h * 0.26);
    ctx.strokeStyle = "#a82436";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w * 0.29, h * 0.66);
    ctx.quadraticCurveTo(w * 0.35, h * 0.72, w * 0.42, h * 0.66);
    ctx.moveTo(w * 0.58, h * 0.66);
    ctx.quadraticCurveTo(w * 0.65, h * 0.72, w * 0.71, h * 0.66);
    ctx.stroke();
    return;
  }

  // Camera-specific architectural markers
  if (scene.camera === "defense" || scene.camera === "prosecution") {
    const colX = scene.camera === "defense" ? w * 0.12 : w * 0.78;
    ctx.fillStyle = "#dfe5ef";
    ctx.fillRect(colX, 0, 84, h * 0.75);
    ctx.fillStyle = "#bcc7d8";
    for (let i = 10; i < 76; i += 16) ctx.fillRect(colX + i, 0, 6, h * 0.75);
  } else if (scene.camera === "witness") {
    // Two angled dark courtroom flags on gold poles
    ctx.fillStyle = "#3f2414";
    ctx.fillRect(w * 0.16, h * 0.08, 72, h * 0.55);
    ctx.fillRect(w * 0.76, h * 0.08, 72, h * 0.55);
    ctx.fillStyle = "#e6bc4a";
    ctx.beginPath();
    ctx.arc(w * 0.16 + 36, h * 0.08, 12, 0, Math.PI * 2);
    ctx.arc(w * 0.76 + 36, h * 0.08, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (scene.camera === "judge") {
    // Ornate gold Scales of Justice medallion behind Judge
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.24, 66, 0, Math.PI * 2);
    ctx.fillStyle = "#c8962e";
    ctx.fill();
    ctx.strokeStyle = "#f7dc84";
    ctx.lineWidth = 5;
    ctx.stroke();
  }

  // Layer 2: Stylized character silhouette behind foreground oak bench
  drawCharacter(ctx, w, h, scene);

  // Layer 3: Foreground Oak Bench (Sandwiches character torso behind the desk!)
  const deskY = h * 0.65;
  const deskGrad = ctx.createLinearGradient(0, deskY, 0, h);
  deskGrad.addColorStop(0, "#b87a3e");
  deskGrad.addColorStop(0.14, "#8a5324");
  deskGrad.addColorStop(1, "#4e2b10");
  ctx.fillStyle = deskGrad;
  ctx.fillRect(0, deskY, w, h - deskY);
  ctx.fillStyle = "#d9a05b";
  ctx.fillRect(0, deskY, w, 6);

  // Desk slams rely on character lean + sprite + subtle screen shake (no floating hands or cartoon arcs).
}

function drawCharacter(ctx, w, h, scene) {
  const palette = {
    defender: { suit: "#1b44b8", tie: "#c92a38", hair: "#121826", skin: "#f4c9a2" },
    prosecutor: { suit: "#6e1b30", tie: "#eef4ff", hair: "#6c768a", skin: "#f2cbb0" },
    judge: { suit: "#181d28", tie: "#e6ecf7", hair: "#d8dee8", skin: "#ebc09b" },
    witness: { suit: "#426b48", tie: "#d6a434", hair: "#3d2b1f", skin: "#ecc19a" },
    co_counsel: { suit: "#222436", tie: "#e8d6ff", hair: "#4a2a1c", skin: "#f5cfb2" },
  }[scene.speaker] || { suit: "#2a4480", tie: "#ffffff", hair: "#141c2c", skin: "#f4c9a2" };

  const leanY = scene.pose === "desk_slam" || scene.pose === "desk_slam_idle" ? 26 : 0;
  const cx = w * 0.5;
  const headY = h * 0.30 + leanY;

  // Shoulders / Suit torso
  ctx.fillStyle = palette.suit;
  ctx.beginPath();
  ctx.moveTo(cx - 118, h * 0.76);
  ctx.quadraticCurveTo(cx - 102, headY + 72, cx - 36, headY + 66);
  ctx.lineTo(cx + 36, headY + 66);
  ctx.quadraticCurveTo(cx + 102, headY + 72, cx + 118, h * 0.76);
  ctx.closePath();
  ctx.fill();

  // Shirt & Tie / Cravat
  ctx.fillStyle = "#f2f6ff";
  ctx.beginPath();
  ctx.moveTo(cx - 24, headY + 66);
  ctx.lineTo(cx, headY + 132);
  ctx.lineTo(cx + 24, headY + 66);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = palette.tie;
  ctx.beginPath();
  ctx.moveTo(cx - 11, headY + 72);
  ctx.lineTo(cx, headY + 148);
  ctx.lineTo(cx + 11, headY + 72);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.fillStyle = palette.skin;
  ctx.beginPath();
  ctx.ellipse(cx, headY, 46, 56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Spiky / sculpted hair crown
  ctx.fillStyle = palette.hair;
  ctx.beginPath();
  ctx.arc(cx, headY - 12, 48, Math.PI, Math.PI * 2);
  ctx.lineTo(cx + 68, headY - 38);
  ctx.lineTo(cx + 26, headY - 56);
  ctx.lineTo(cx + 52, headY - 76);
  ctx.lineTo(cx - 18, headY - 58);
  ctx.lineTo(cx - 56, headY - 34);
  ctx.closePath();
  ctx.fill();

  // Pointing arm overlay for iconic `point` pose
  if (scene.pose === "point") {
    const dir = scene.camera === "prosecution" ? -1 : 1;
    ctx.strokeStyle = palette.suit;
    ctx.lineWidth = 30;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx + dir * 48, headY + 102);
    ctx.lineTo(cx + dir * 185, headY + 86);
    ctx.stroke();
    ctx.fillStyle = palette.skin;
    ctx.beginPath();
    ctx.ellipse(cx + dir * 204, headY + 84, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sweat / breakdown drops
  if (scene.pose === "sweat" || scene.pose === "breakdown") {
    ctx.fillStyle = "#58d0ff";
    ctx.beginPath();
    ctx.ellipse(cx + 54, headY - 14, 7, 13, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ==========================================================================
   Safe DOM Text Tokenization (Zero innerHTML) + Typewriter
   ========================================================================== */
function renderFormattedText(targetEl, fullText, emphasisTerms = []) {
  targetEl.replaceChildren();
  if (!emphasisTerms || emphasisTerms.length === 0) {
    targetEl.appendChild(document.createTextNode(fullText));
    return;
  }
  const escaped = emphasisTerms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = fullText.split(re);
  for (const part of parts) {
    if (!part) continue;
    const isMatch = emphasisTerms.some((t) => t.toLowerCase() === part.toLowerCase());
    if (isMatch) {
      const span = document.createElement("span");
      span.className = "aa-ink-emphasis";
      span.textContent = part;
      targetEl.appendChild(span);
    } else {
      targetEl.appendChild(document.createTextNode(part));
    }
  }
}

function typeDialogue(beat) {
  const fullText = beat.text || "";
  const styleClass = {
    spoken: "aa-text-spoken",
    thought: "aa-text-thought",
    testimony: "aa-text-testimony",
    title: "aa-text-title",
    intro_stamp: "aa-text-intro",
  }[beat.text_style] || "aa-text-spoken";

  els.dialogueText.className = `aa-dialogue-text ${styleClass}`;
  els.dialogueText.replaceChildren();
  els.chevNext.hidden = true;

  let pos = 0;
  const delay = beat.text_style === "intro_stamp" ? 42 : 22;
  typewriterTimer = setInterval(() => {
    pos += 1;
    const slice = fullText.slice(0, pos);
    renderFormattedText(els.dialogueText, slice, beat.emphasis_terms);
    const ch = fullText[pos - 1];
    if (ch && ch.trim() && (beat.text_style === "intro_stamp" || pos % 2 === 0)) {
      audio.playBlipForSpeaker(beat.speaker, beat.text_style, beat.character_id);
    }
    if (pos >= fullText.length) {
      clearInterval(typewriterTimer);
      typewriterTimer = null;
      els.chevNext.hidden = false;
      // Settle desk_slam -> desk_slam_idle after typing/impact
      if (currentScene.pose === "desk_slam") {
        currentScene = { ...currentScene, pose: "desk_slam_idle" };
        drawStage(currentScene);
      }
    }
  }, delay);
}

function updateBgmLabel(track) {
  els.bgmButtons.querySelectorAll("button").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.bgm === track);
  });
}

function renderBeat(index) {
  clearTimers();
  beatIdx = ((index % MINI_TRIAL.length) + MINI_TRIAL.length) % MINI_TRIAL.length;
  const beat = MINI_TRIAL[beatIdx];

  if (beat.stop_loop_sfx) audio.stopLoopSfx();
  if (beat.bgm) {
    audio.setBgmTrack(beat.bgm);
    updateBgmLabel(beat.bgm);
  }
  if (beat.loop_sfx) audio.startLoopSfx(beat.loop_sfx);

  const applyScene = () => {
    currentScene = { camera: beat.camera, speaker: beat.speaker, pose: beat.pose };
    drawStage(currentScene);

    const inCrossExam = Boolean(beat.cross_exam_active);
    crossExamActive = inCrossExam;
    els.testimonyBadge.hidden = !beat.testimony_badge;
    // During initial Witness Testimony, show only [Esc] Record + forward >>;
    // lock & hide [Q] Press, [Tab] Present, << back chevron, and Court Record Present until Cross-Examination begins.
    els.keycapHud.hidden = !beat.testimony_badge && !inCrossExam;
    els.hudPress.hidden = !inCrossExam;
    els.hudPress.disabled = !inCrossExam;
    els.hudPresent.hidden = !inCrossExam;
    els.hudPresent.disabled = !inCrossExam;
    els.btnRecPresent.hidden = !inCrossExam;
    els.btnRecPresent.disabled = !inCrossExam;
    els.chevPrev.hidden = !inCrossExam;
    renderPenaltyGauge(Boolean(beat.gauge_visible), 0);

    // Alternating Evidence Popup (always opposite speaker's head)
    if (beat.evidence_ref) {
      const ev = EVIDENCE_ITEMS.find((item) => item.id === beat.evidence_ref);
      if (ev) {
        els.evPopup.classList.toggle("is-left", beat.evidence_popup_side === "left");
        els.evPopup.classList.toggle("is-right", beat.evidence_popup_side !== "left");
        els.evPopupIcon.textContent = ev.icon;
        els.evPopupTitle.textContent = ev.name;
        els.evPopup.hidden = false;
      }
    } else {
      els.evPopup.hidden = true;
    }

    // Nameplate (omitted on intro_stamp / narrator)
    if (beat.hide_nameplate || !beat.nameplate) {
      els.nameplate.hidden = true;
    } else {
      els.nameplate.hidden = false;
      els.nameplate.textContent = beat.nameplate;
    }

    if (beat.transition === "flash_white") triggerFlash();
    if (beat.transition === "pan_left" || beat.transition === "pan_right") triggerPan(beat.transition);
    if (beat.shake) triggerShake();
    if (beat.banner) triggerBanner(beat.banner);
    if (beat.callout) triggerCallout(beat.callout);
    if (beat.sfx && !beat.verdict_slam_parts && beat.text_style !== "intro_stamp") {
      audio.playSfx(beat.sfx);
    }
    if (beat.penalty_delta) applyDamage(beat.penalty_delta);

    if (beat.verdict_slam_parts) {
      els.confettiLayer.hidden = true;
      runVerdictSlam(beat.verdict_slam_parts, () => {
        drawStage({ camera: "wide", speaker: "judge", pose: "idle" });
        ensureConfetti();
        els.confettiLayer.hidden = false;
        audio.playSfx("verdict_fanfare", { verdict: "NOT_GUILTY" });
        typeDialogue(beat);
      });
    } else if (beat.hide_dialogue_box) {
      els.confettiLayer.hidden = !beat.confetti;
      els.dialogueWrap.hidden = true;
    } else {
      els.confettiLayer.hidden = !beat.confetti;
      els.dialogueWrap.hidden = false;
      typeDialogue(beat);
    }
  };

  // Witness Testimony Exit Fade: hide dialogue box, fade full stage to black (~240ms),
  // hold brief dark breath (~100ms) while swapping camera/HUD, fade back in (~240ms),
  // and ONLY start typing the next dialogue once the fade-in finishes.
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (beat.transition_fade && !reducedMotion) {
    els.dialogueWrap.hidden = true;
    els.fadeVeil.classList.add("is-dark");
    schedule(() => {
      // Swap scene & HUD under cover of darkness without starting text yet
      currentScene = { camera: beat.camera, speaker: beat.speaker, pose: beat.pose };
      drawStage(currentScene);
      els.testimonyBadge.hidden = !beat.testimony_badge;
      els.keycapHud.hidden = true;
      els.chevPrev.hidden = true;
      els.evPopup.hidden = true;
      renderPenaltyGauge(Boolean(beat.gauge_visible), 0);
      schedule(() => {
        els.fadeVeil.classList.remove("is-dark");
        schedule(() => {
          applyScene();
        }, 240);
      }, 100);
    }, 240);
  } else {
    els.fadeVeil.classList.remove("is-dark");
    applyScene();
  }
}

/* ==========================================================================
   8-Slot Court Record Modal & Visual Case Select Hub
   ========================================================================== */
function renderCourtRecord() {
  const item = EVIDENCE_ITEMS[selectedEvidenceIdx] || EVIDENCE_ITEMS[0];
  els.recThumb.textContent = item.icon;
  els.recName.textContent = item.name;
  els.recLines.replaceChildren();
  for (const line of item.lines) {
    const div = document.createElement("div");
    div.className = "aa-record-line";
    div.textContent = line;
    els.recLines.appendChild(div);
  }

  els.recStrip.replaceChildren();
  for (let i = 0; i < 8; i += 1) {
    const ev = EVIDENCE_ITEMS[i] || null;
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = i === selectedEvidenceIdx ? "aa-record-slot is-selected" : "aa-record-slot";
    slot.textContent = ev ? ev.icon : "—";
    if (i === selectedEvidenceIdx) {
      for (const corner of ["aa-reticle-tl", "aa-reticle-tr", "aa-reticle-bl", "aa-reticle-br"]) {
        const ret = document.createElement("span");
        ret.className = `aa-reticle-corner ${corner}`;
        slot.appendChild(ret);
      }
    }
    slot.addEventListener("click", () => {
      if (!ev) return;
      selectedEvidenceIdx = i;
      audio.playSfx("blip_male");
      renderCourtRecord();
    });
    els.recStrip.appendChild(slot);
  }
}

function renderCasesHub() {
  els.casesGrid.replaceChildren();
  for (const item of DEMO_CASES) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = item.id === "case_1" ? "aa-case-card is-active" : "aa-case-card";

    const thumb = document.createElement("div");
    thumb.className = "aa-case-thumb";
    const c = document.createElement("canvas");
    c.className = "aa-case-thumb-canvas";
    c.width = 480;
    c.height = 240;
    drawStage({ camera: "wide", speaker: "judge", pose: "idle" }, c);
    thumb.appendChild(c);

    const body = document.createElement("div");
    body.className = "aa-case-body";

    const head = document.createElement("div");
    head.className = "aa-case-header";
    const title = document.createElement("span");
    title.className = "aa-case-title";
    title.textContent = item.title;
    const pill = document.createElement("span");
    pill.className = `aa-pill ${item.pillClass}`;
    pill.textContent = item.verdict;
    head.append(title, pill);

    const meta = document.createElement("div");
    meta.className = "aa-case-meta";
    meta.textContent = item.meta;

    body.append(head, meta);
    card.append(thumb, body);
    card.addEventListener("click", () => {
      els.casesHub.hidden = true;
      if (els.caseTitle) els.caseTitle.textContent = item.title;
      audio.playSfx("evidence_added");
      penaltyHp = 10;
      renderBeat(0);
    });
    els.casesGrid.appendChild(card);
  }
}

/* ==========================================================================
   Build BGM & SFX Playground Controls + Keyboard Shortcuts
   ========================================================================== */
function initSoundboards() {
  for (const track of BGM_SLOTS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "aa-demo-btn";
    btn.dataset.bgm = track;
    btn.textContent = track.replace("bgm_", "");
    btn.addEventListener("click", async () => {
      await audio.unlock();
      audio.setBgmTrack(track);
      updateBgmLabel(track);
    });
    els.bgmButtons.appendChild(btn);
  }

  const sfxPads = [
    ["desk_slam", "Desk Slam"],
    ["gavel", "Gavel"],
    ["gavel_triple", "Gavel x3"],
    ["objection_defender", "OBJECTION! (Phoenix)"],
    ["objection_edgeworth", "OBJECTION! (Edgeworth)"],
    ["objection_franziska", "OBJECTION! (Franziska)"],
    ["objection_godot", "OBJECTION! (Godot)"],
    ["hold_it_defender", "HOLD IT!"],
    ["take_that_defender", "TAKE THAT!"],
    ["testimony_start", "Testimony Chime"],
    ["evidence_present", "Evidence Present"],
    ["evidence_added", "Evidence Added (Shing!)"],
    ["realization", "Realization!"],
    ["damage", "Penalty Damage"],
    ["typewriter", "Typewriter"],
    ["blip_male", "Blip Male"],
    ["blip_female", "Blip Female"],
    ["blip_judge", "Blip Judge"],
    ["verdict_slam", "Verdict Slam"],
    ["verdict_fanfare", "Victory Fanfare"],
  ];

  for (const [slot, label] of sfxPads) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "aa-demo-btn";
    btn.textContent = label;
    btn.addEventListener("click", async () => {
      await audio.unlock();
      audio.playSfx(slot);
    });
    els.sfxButtons.appendChild(btn);
  }
}

document.querySelectorAll("[data-bgm='stop']").forEach((btn) => {
  btn.addEventListener("click", () => {
    audio.stopBgm();
    updateBgmLabel("stop");
  });
});

document.querySelectorAll("[data-fx]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    await audio.unlock();
    const fx = btn.dataset.fx;
    if (fx === "slam-defense") {
      currentScene = { camera: "defense", speaker: "defender", pose: "desk_slam" };
      drawStage(currentScene);
      triggerPan("pan_left");
      triggerShake();
      audio.playSfx("desk_slam");
      schedule(() => {
        currentScene = { ...currentScene, pose: "desk_slam_idle" };
        drawStage(currentScene);
      }, 1150);
    } else if (fx === "slam-prosecution") {
      currentScene = { camera: "prosecution", speaker: "prosecutor", pose: "desk_slam" };
      drawStage(currentScene);
      triggerPan("pan_right");
      triggerShake();
      audio.stopBgm();
      updateBgmLabel("stop");
      audio.playSfx("desk_slam");
      schedule(() => {
        currentScene = { ...currentScene, pose: "desk_slam_idle" };
        drawStage(currentScene);
      }, 1150);
    } else if (fx === "hold-it") {
      triggerCallout("HOLD IT!");
      audio.playSfx("hold_it_defender");
    } else if (fx === "objection") {
      audio.stopBgm();
      updateBgmLabel("stop");
      triggerCallout("OBJECTION!");
      audio.playSfx("objection_defender");
    } else if (fx === "take-that") {
      audio.stopBgm();
      updateBgmLabel("stop");
      triggerCallout("TAKE THAT!");
      audio.playSfx("take_that_defender");
    } else if (fx === "damage") {
      if (penaltyHp <= 0) penaltyHp = 10;
      renderPenaltyGauge(true, 0);
      applyDamage(-2);
      triggerShake();
    } else if (fx === "gavel-triple") {
      drawStage({ camera: "gavel", speaker: "judge", pose: "gavel" });
      triggerFlash();
      triggerShake();
      audio.playSfx("gavel_triple");
    } else if (fx === "verdict-slam") {
      runVerdictSlam(["Not", "Guilty"], () => {
        drawStage({ camera: "wide", speaker: "judge", pose: "idle" });
        ensureConfetti();
        els.confettiLayer.hidden = false;
        audio.playSfx("verdict_fanfare", { verdict: "NOT_GUILTY" });
        audio.setBgmTrack("bgm_verdict");
        updateBgmLabel("bgm_verdict");
      });
    } else if (fx === "banner-witness") {
      triggerBanner("witness");
      audio.playSfx("testimony_start");
    } else if (fx === "banner-crossexam") {
      triggerBanner("crossexam");
      audio.playSfx("testimony_start");
    }
  });
});

document.getElementById("btn-next").addEventListener("click", async () => {
  await audio.unlock();
  renderBeat(beatIdx + 1);
});

document.getElementById("btn-prev").addEventListener("click", async () => {
  await audio.unlock();
  renderBeat(beatIdx - 1);
});

document.getElementById("btn-restart").addEventListener("click", async () => {
  await audio.unlock();
  penaltyHp = 10;
  renderBeat(0);
});

document.getElementById("btn-rec-close").addEventListener("click", () => {
  els.recordModal.hidden = true;
});

document.getElementById("btn-rec-present").addEventListener("click", async () => {
  if (!crossExamActive) return;
  await audio.unlock();
  els.recordModal.hidden = true;
  const ev = EVIDENCE_ITEMS[selectedEvidenceIdx];
  els.evPopup.classList.remove("is-left");
  els.evPopup.classList.add("is-right");
  els.evPopupIcon.textContent = ev.icon;
  els.evPopupTitle.textContent = ev.name;
  els.evPopup.hidden = false;
  audio.stopBgm();
  updateBgmLabel("stop");
  triggerCallout("TAKE THAT!");
  audio.playSfx("take_that_defender");
});

document.getElementById("btn-cases").addEventListener("click", () => {
  els.casesHub.hidden = !els.casesHub.hidden;
});

document.getElementById("btn-cases-close").addEventListener("click", () => {
  els.casesHub.hidden = true;
});

document.getElementById("hud-press").addEventListener("click", () => {
  if (!crossExamActive) return;
  triggerCallout("HOLD IT!");
  audio.playSfx("hold_it_defender");
});

document.getElementById("hud-present").addEventListener("click", () => {
  if (!crossExamActive) return;
  renderCourtRecord();
  els.recordModal.hidden = false;
  audio.playSfx("evidence_present");
});

document.getElementById("hud-record").addEventListener("click", () => {
  renderCourtRecord();
  els.recordModal.hidden = !els.recordModal.hidden;
});

els.btnMuteSfx.addEventListener("click", () => {
  audio.setSfxMuted(!audio.sfxMuted);
  els.btnMuteSfx.textContent = audio.sfxMuted ? "SFX: Muted" : "SFX: On";
  els.btnMuteSfx.classList.toggle("is-active", audio.sfxMuted);
});

els.btnMuteBgm.addEventListener("click", () => {
  audio.setBgmMuted(!audio.bgmMuted);
  els.btnMuteBgm.textContent = audio.bgmMuted ? "BGM: Muted" : "BGM: On";
  els.btnMuteBgm.classList.toggle("is-active", audio.bgmMuted);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!els.recordModal.hidden || !els.casesHub.hidden) {
      els.recordModal.hidden = true;
      els.casesHub.hidden = true;
    } else if (!els.keycapHud.hidden) {
      renderCourtRecord();
      els.recordModal.hidden = false;
    }
  } else if ((e.key === "q" || e.key === "Q") && crossExamActive) {
    triggerCallout("HOLD IT!");
    audio.playSfx("hold_it_defender");
  } else if (e.key === "Tab" && crossExamActive) {
    e.preventDefault();
    renderCourtRecord();
    els.recordModal.hidden = false;
    audio.playSfx("evidence_present");
  } else if (e.key === "ArrowRight") {
    renderBeat(beatIdx + 1);
  } else if (e.key === "ArrowLeft" && crossExamActive) {
    renderBeat(beatIdx - 1);
  }
});

buildPenaltyGauge();
initSoundboards();
renderCourtRecord();
renderCasesHub();
renderBeat(6); // Open immediately on the dramatic Defense Desk Slam beat!
