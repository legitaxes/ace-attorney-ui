/**
 * Phoenix Wright: Ace Attorney Trilogy — Standalone WebAudio SFX & BGM Engine
 *
 * Schema v4 · 42 SFX slots · 12 BGM slots · Strict-CSP-safe · Zero dependencies.
 * - Strict character-accurate voice rule: voice callouts (objection_*, hold_it_*,
 *   take_that_*) NEVER fall back to another character's voice clip. Missing voice
 *   clips synthesize a pitch-tuned non-voice Ace Attorney dramatic callout sting.
 * - Automatic BGM RMS loudness leveling, zero-crossing loop trimming, equal-power
 *   OST fade-out crossfading, and 20ms click-free hard stops (`bgm: "stop"`).
 * - Works out of the box with zero audio files via procedural WebAudio synthesis;
 *   call `setManifestAudio(slotUrlMap)` to layer in custom MP3/OGG/WAV/M4A packs.
 */

const FEMALE_CHARACTER_IDS = new Set(["lotta", "maggey", "mia", "co_counsel", "franziska"]);

const CALLOUT_PITCH = {
  defender: 1.0,
  prosecutor: 0.88,
  co_counsel: 1.12,
  edgeworth: 0.88,
  payne: 0.98,
  franziska: 1.08,
  manfred: 0.78,
  godot: 0.84,
};

const VOICE_CALLOUT_RE = /^(objection|hold_it|take_that)(?:_([a-z0-9_]+))?$/;
const CALLOUT_KINDS = ["objection", "hold_it", "take_that"];

export const SFX_SLOTS = [
  "typewriter", "blip_male", "blip_female", "blip_judge", "gavel", "gavel_triple", "desk_slam",
  ...CALLOUT_KINDS,
  ...CALLOUT_KINDS.flatMap((k) => ["defender", "prosecutor"].map((who) => `${k}_${who}`)),
  ...["co_counsel", "edgeworth", "payne", "franziska", "manfred", "godot"]
    .flatMap((who) => CALLOUT_KINDS.map((k) => `${k}_${who}`)),
  "testimony_start", "evidence_present", "evidence_added", "realization", "damage",
  "gallery_murmur", "verdict_slam", "verdict_fanfare",
];

export const BGM_SLOTS = [
  "lobby", "court", "cross_exam", "moderato", "allegro", "objection", "pursuit", "pursuit_var",
  "suspense", "truth", "reminiscence", "verdict",
].map((n) => `bgm_${n}`);

// Strictly non-voice mechanical SFX fallbacks ONLY.
const SFX_FALLBACK_CHAIN = {
  blip_judge: ["blip_male"],
  gavel_triple: ["gavel"],
  verdict_slam: ["desk_slam"],
};

const BGM_CROSS_FALLBACK = {
  bgm_moderato: "bgm_cross_exam",
  bgm_cross_exam: "bgm_moderato",
  bgm_pursuit_var: "bgm_pursuit",
};

export const DEFAULT_SFX_VOLUME = 0.42;
export const DEFAULT_BGM_VOLUME = 0.42;
export const BGM_HARD_STOP_SEC = 0.02;
export const TYPEWRITER_DEBOUNCE_MS = 55;
export const GAVEL_TRIPLE_OFFSETS_SEC = [0, 0.34, 0.68];
export const VOICE_CALLOUT_GAIN_MULTIPLIER = 0.95;
const CRITICAL_PRELOAD_SFX = ["gavel", "desk_slam", "evidence_added", "verdict_slam"];

export const SFX_GAIN_MULTIPLIER = {
  gallery_murmur: 0.34,
  blip_male: 0.50,
  blip_female: 0.50,
  blip_judge: 0.50,
  typewriter: 0.60,
  evidence_added: 0.80,
  ...Object.fromEntries([
    "gavel", "gavel_triple", "desk_slam", "damage", "realization", "verdict_slam",
    "testimony_start", "evidence_present", "verdict_fanfare",
  ].map((k) => [k, 0.78])),
};

export const TARGET_BGM_RMS = 0.125;
export const BGM_NORMALIZE_MIN_GAIN = 0.35;
export const BGM_NORMALIZE_MAX_GAIN = 1.25;

export const BGM_GAIN_MULTIPLIER = {
  ...Object.fromEntries(BGM_SLOTS.map((k) => [k, 1.0])),
  bgm_objection: 0.78,
  bgm_pursuit: 0.78,
  bgm_pursuit_var: 0.78,
  bgm_suspense: 0.90,
  bgm_truth: 0.94,
  bgm_reminiscence: 0.94,
};

const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tryDo = (fn) => {
  try {
    fn();
  } catch (_err) {
    // node already stopped or disconnected
  }
};
const disconnect = (...nodes) => nodes.forEach((n) => n && tryDo(() => n.disconnect()));

export function getBgmGainMultiplier(trackName) {
  const key = String(trackName || "").toLowerCase();
  return own(BGM_GAIN_MULTIPLIER, key) ? BGM_GAIN_MULTIPLIER[key] : 1.0;
}

function computeBgmNormalizeGain(medianRms) {
  if (!Number.isFinite(medianRms) || medianRms <= 0.003) return 1.0;
  return Math.max(BGM_NORMALIZE_MIN_GAIN, Math.min(BGM_NORMALIZE_MAX_GAIN, TARGET_BGM_RMS / medianRms));
}

export function getSfxGainMultiplier(slot) {
  const key = String(slot || "").toLowerCase();
  if (own(SFX_GAIN_MULTIPLIER, key)) return SFX_GAIN_MULTIPLIER[key];
  return VOICE_CALLOUT_RE.test(key) ? VOICE_CALLOUT_GAIN_MULTIPLIER : 0.78;
}

const DEFAULT_CROSSFADE_SEC = 1.4;

const EQUAL_POWER_CURVES = (() => {
  const steps = 64;
  const fadeIn = new Float32Array(steps);
  const fadeOut = new Float32Array(steps);
  for (let i = 0; i < steps; i += 1) {
    const t = i / (steps - 1);
    fadeIn[i] = Math.sin(t * (Math.PI / 2));
    fadeOut[i] = Math.cos(t * (Math.PI / 2));
  }
  return { fadeIn, fadeOut };
})();

function findNearestZeroCrossing(channelData, targetIdx, sampleRate) {
  const len = channelData.length;
  if (len === 0) return 0;
  const clamped = Math.max(0, Math.min(len - 1, Math.round(targetIdx)));
  const radius = Math.min(Math.floor(sampleRate * 0.01), len - 1);
  let bestIdx = clamped;
  let bestAbs = Math.abs(channelData[clamped]);

  for (let offset = 1; offset <= radius; offset += 1) {
    for (const sign of [-1, 1]) {
      const idx = clamped + sign * offset;
      if (idx <= 0 || idx >= len) continue;
      const prev = channelData[idx - 1];
      const cur = channelData[idx];
      if ((prev <= 0 && cur >= 0) || (prev >= 0 && cur <= 0)) {
        return Math.abs(cur) <= Math.abs(prev) ? idx : idx - 1;
      }
      const absCur = Math.abs(cur);
      if (absCur < bestAbs) {
        bestAbs = absCur;
        bestIdx = idx;
      }
    }
  }
  return bestIdx;
}

function scanActiveRange(buf, guardSec) {
  const { sampleRate, length } = buf;
  const duration = typeof buf.duration === "number" && buf.duration > 0 ? buf.duration : length / sampleRate;
  const numCh = Math.min(2, Math.max(1, buf.numberOfChannels || 1));
  const channels = Array.from({ length: numCh }, (_, c) => buf.getChannelData(c));
  const loud = (i) => channels.some((ch) => Math.abs(ch[i]) > 0.002);

  let first = -1;
  for (let i = 0; i < length; i += 1) {
    if (loud(i)) {
      first = i;
      break;
    }
  }
  if (first < 0 || first >= length - Math.floor(sampleRate * guardSec)) first = 0;

  let last = length - 1;
  for (let i = length - 1; i > first; i -= 1) {
    if (loud(i)) {
      last = i;
      break;
    }
  }
  return { sampleRate, length, duration, numCh, channels, first, last };
}

function zeroCrossBounds(r, minSpan) {
  const loopStart = findNearestZeroCrossing(r.channels[0], r.first, r.sampleRate) / r.sampleRate;
  const zEnd = findNearestZeroCrossing(r.channels[0], r.last, r.sampleRate) / r.sampleRate;
  return { loopStart, loopEnd: Math.max(loopStart + minSpan, Math.min(r.duration, zEnd)) };
}

export function findTrimmedLoopBounds(buf) {
  if (!buf || !buf.sampleRate || !buf.length) return { loopStart: 0, loopEnd: 0 };
  return zeroCrossBounds(scanActiveRange(buf, 0.1), 0.05);
}

export function analyzeBgmLoop(buf) {
  if (!buf || !buf.sampleRate || !buf.length) {
    return { loopStart: 0, loopEnd: 0, hasFadeOut: false, fadeSec: 0, medianRms: 0, normalizeGain: 1.0 };
  }
  const r = scanActiveRange(buf, 0.5);
  const { sampleRate, length, duration, numCh, channels, first } = r;
  const trimStart = first / sampleRate;
  const trimEnd = Math.max(trimStart + 0.1, (r.last + 1) / sampleRate);

  const winSamples = Math.max(1, Math.floor(sampleRate * 0.25));
  const windows = [];
  for (let start = first; start < length; start += winSamples) {
    const end = Math.min(length, start + winSamples);
    const count = end - start;
    if (count < Math.floor(winSamples * 0.25)) break;
    let sumSq = 0;
    for (let i = start; i < end; i += 1) {
      let s = 0;
      for (let c = 0; c < numCh; c += 1) s += channels[c][i] * channels[c][i];
      sumSq += s / numCh;
    }
    windows.push({ end, rms: Math.sqrt(sumSq / count) });
  }

  const activeRms = windows.map((w) => w.rms).filter((v) => v > 0.003).sort((a, b) => a - b);
  const medianRms = activeRms.length > 0 ? activeRms[Math.floor(activeRms.length / 2)] : 0;
  const normalizeGain = computeBgmNormalizeGain(medianRms);
  const plain = { hasFadeOut: false, fadeSec: 0, medianRms, normalizeGain };

  if (activeRms.length < 4 || trimEnd - trimStart < 2.2) {
    return { ...zeroCrossBounds(r, 0.1), ...plain };
  }

  const threshold = medianRms * 0.5;
  let lastLoudWinIdx = windows.length - 1;
  while (lastLoudWinIdx > 0 && windows[lastLoudWinIdx].rms < threshold) lastLoudWinIdx -= 1;

  const loudEndSec = windows[lastLoudWinIdx].end / sampleRate;
  const tailDuration = duration - loudEndSec;
  const finalRms = windows[windows.length - 1].rms;
  const hasFadeOut =
    lastLoudWinIdx < windows.length - 2 &&
    (tailDuration >= 1.25 || (tailDuration >= 0.75 && finalRms < medianRms * 0.25));

  if (hasFadeOut) {
    const rawLoopEnd = Math.min(duration - 0.05, Math.max(trimStart + 2.0, loudEndSec - 0.25));
    const span = rawLoopEnd - trimStart;
    if (span >= 2.0) {
      return {
        loopStart: trimStart,
        loopEnd: rawLoopEnd,
        hasFadeOut: true,
        fadeSec: Math.min(DEFAULT_CROSSFADE_SEC, span * 0.25),
        medianRms,
        normalizeGain,
      };
    }
  }
  return { ...zeroCrossBounds(r, 0.1), ...plain };
}

function midiHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const seq = (bpm, subdiv, bass, arp, lead) => {
  const steps = (s) => s.trim().split(/\s+/).map(Number);
  return { bpm, subdiv, bass: steps(bass), arp: steps(arp), lead: steps(lead) };
};

const MODERATO_SEQ = seq(124, 2,
  "45 0 45 48 52 0 48 45  41 0 41 45 48 0 45 41  43 0 43 47 50 0 47 43  40 0 44 47 52 47 44 40",
  "57 60 64 60 57 60 64 67  53 57 60 57 53 57 60 64  55 59 62 59 55 59 62 65  52 56 59 64 59 56 52 56",
  "69 0 72 0 71 69 67 0  65 0 69 0 67 65 64 0  67 0 71 0 69 67 65 64  64 0 68 71 76 0 71 0");

export const BGM_SEQUENCES = {
  bgm_lobby: seq(94, 2,
    "45 0 52 0 45 0 52 0  41 0 48 0 41 0 48 0  43 0 50 0 43 0 50 0  40 0 47 0 40 0 44 0",
    "57 60 64 60 57 60 64 69  53 57 60 57 53 57 60 65  55 59 62 59 55 59 62 67  52 56 59 56 52 56 59 64",
    "69 0 0 72 71 0 69 0  65 0 0 69 67 0 65 0  67 0 0 71 69 0 67 0  64 0 0 0 68 0 0 0"),
  bgm_court: seq(108, 2,
    "38 0 45 0 38 0 45 43  41 0 48 0 41 0 48 45  43 0 50 0 43 0 50 48  45 0 52 0 45 43 41 40",
    "50 53 57 53 50 53 57 62  53 57 60 57 53 57 60 65  55 58 62 58 55 58 62 67  57 61 64 61 57 64 61 57",
    "62 0 0 65 69 0 67 65  65 0 0 69 72 0 70 69  67 0 70 0 74 0 72 70  69 0 0 67 69 0 0 0"),
  bgm_allegro: seq(146, 4,
    "47 59 47 59 47 59 50 54  43 55 43 55 43 55 47 50  45 57 45 57 45 57 49 52  42 54 46 58 49 54 46 42",
    "59 62 66 71 66 62 59 66  55 59 62 67 62 59 55 62  57 61 64 69 64 61 57 64  54 58 61 66 61 58 54 61",
    "71 0 74 73 71 0 66 0  67 0 71 69 67 0 62 0  69 0 73 71 69 67 66 64  66 0 70 73 78 0 73 0"),
  bgm_objection: seq(140, 2,
    "48 48 55 48 48 55 51 53  44 44 51 44 46 46 53 46  48 48 55 48 46 46 53 46  44 46 48 51 55 53 51 46",
    "60 63 67 72 67 63 60 67  56 60 63 68 58 62 65 70  60 63 67 72 58 62 65 70  56 60 63 67 70 67 63 58",
    "72 0 75 74 72 75 79 0  75 74 72 70 74 0 70 0  72 0 75 77 79 0 75 74  72 74 75 79 82 0 79 0"),
  bgm_pursuit: seq(160, 4,
    "40 52 40 52 40 52 43 47  48 60 48 60 47 59 45 57  43 55 43 55 45 57 47 59  48 47 45 43 47 47 50 54",
    "64 67 71 76 71 67 64 67  60 64 67 72 67 64 62 66  67 71 74 79 74 71 69 72  72 71 69 67 66 71 75 78",
    "76 0 79 78 76 0 71 0  72 0 76 74 71 0 69 0  71 74 79 0 78 76 74 71  72 74 76 79 78 0 75 0"),
  bgm_pursuit_var: seq(168, 4,
    "40 52 40 52 43 55 47 59  48 60 48 60 47 59 45 57  43 55 45 57 47 59 48 60  50 48 47 45 47 50 54 59",
    "64 71 76 79 76 71 67 71  60 67 72 76 72 67 66 71  67 74 79 83 79 74 72 76  74 72 71 69 71 75 78 83",
    "76 79 83 82 79 76 79 0  76 79 84 83 79 0 78 76  79 83 86 0 84 83 79 78  79 81 83 86 87 0 83 0"),
  bgm_suspense: seq(102, 2,
    "36 0 0 36 37 0 0 36  36 0 0 36 39 0 37 0  36 0 0 36 37 0 0 36  34 0 36 0 37 0 39 0",
    "48 0 55 0 49 0 55 0  48 0 55 0 51 0 55 0  48 0 54 0 49 0 54 0  46 0 53 0 49 0 55 0",
    "60 0 0 0 61 0 0 0  0 0 60 0 63 0 61 0  60 0 0 0 66 0 65 0  63 0 0 0 61 0 0 0"),
  bgm_truth: seq(126, 2,
    "38 0 45 38 38 0 45 41  46 0 53 46 45 0 52 45  43 0 50 43 41 0 48 41  45 0 49 52 57 0 52 45",
    "62 65 69 74 69 65 62 69  58 62 65 70 69 64 61 69  55 58 62 67 65 60 57 65  61 64 69 73 76 73 69 64",
    "74 0 72 69 74 0 77 0  74 0 70 69 69 0 0 0  67 0 70 74 72 0 69 65  69 0 73 76 81 0 76 0"),
  bgm_reminiscence: seq(78, 2,
    "45 0 0 0 52 0 0 0  41 0 0 0 48 0 0 0  38 0 0 0 45 0 0 0  40 0 0 0 47 0 44 0",
    "57 60 64 69 64 60 57 64  53 57 60 65 60 57 53 60  50 53 57 62 57 53 50 57  52 56 59 64 59 56 52 59",
    "72 0 0 71 69 0 64 0  65 0 0 69 67 0 0 0  69 0 0 67 65 0 62 0  64 0 0 0 68 0 0 0"),
  bgm_verdict: seq(122, 2,
    "48 0 55 0 48 0 55 52  45 0 52 0 45 0 52 48  41 0 48 0 43 0 50 0  48 0 55 0 48 52 55 60",
    "60 64 67 72 67 64 60 64  57 60 64 69 64 60 57 60  53 57 60 65 55 59 62 67  60 64 67 72 76 72 67 64",
    "72 0 74 76 79 0 76 0  72 0 71 69 72 0 0 0  69 0 72 74 79 0 74 0  72 0 76 79 84 0 0 0"),
  bgm_cross_exam: MODERATO_SEQ,
  bgm_moderato: MODERATO_SEQ,
};

const SFX_SYNTH = {
  typewriter: "_synthTypewriterClick",
  desk_slam: "_synthDeskSlam",
  gavel: "_synthGavel",
  testimony_start: "_synthTestimonyStart",
  evidence_present: "_synthEvidencePresent",
  evidence_added: "_synthEvidenceAdded",
  realization: "_synthRealization",
  damage: "_synthDamage",
  gallery_murmur: "_synthGalleryMurmur",
  verdict_slam: "_synthVerdictSlam",
};

const BLIP_SPECS = {
  blip_male: [430, 35, "square", 0.032, 0.22],
  blip_female: [670, 45, "triangle", 0.03, 0.28],
  blip_judge: [275, 22, "sawtooth", 0.038, 0.2],
};

const CALLOUT_CHORDS = {
  objection: [261.63, 329.63, 392.0, 523.25],
  hold_it: [293.66, 369.99, 440.0, 587.33],
  take_that: [329.63, 415.3, 493.88, 659.25],
};

const FANFARES = {
  guilty: [
    [0.0, 0.32, [146.83, 220.0, 293.66, 349.23]],
    [0.34, 0.32, [130.81, 196.0, 261.63, 311.13]],
    [0.7, 0.9, [110.0, 164.81, 220.0, 261.63]],
  ],
  continuance: [
    [0.0, 0.28, [220.0, 293.66, 329.63, 440.0]],
    [0.32, 0.75, [246.94, 329.63, 392.0, 493.88]],
  ],
  not_guilty: [
    [0.0, 0.16, [261.63, 329.63, 392.0, 523.25]],
    [0.18, 0.16, [293.66, 369.99, 440.0, 587.33]],
    [0.36, 0.2, [329.63, 415.3, 493.88, 659.25]],
    [0.58, 0.95, [392.0, 493.88, 587.33, 783.99]],
  ],
};

export class CourtroomAudio {
  constructor(options = {}) {
    this.getAuthHeaders = typeof options.getAuthHeaders === "function"
      ? options.getAuthHeaders
      : () => ({});
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.bgmGain = null;
    this.noiseBuffer = null;

    this.sfxMuted = false;
    this.bgmMuted = false;
    this.sfxVolume = typeof options.sfxVolume === "number" ? options.sfxVolume : DEFAULT_SFX_VOLUME;
    this.bgmVolume = typeof options.bgmVolume === "number" ? options.bgmVolume : DEFAULT_BGM_VOLUME;

    this.manifestAudio = {};
    this.decodedBuffers = new Map();
    this.pendingLoads = new Map();
    this._bgmLoopMeta = new WeakMap();
    this._lastTypewriterMs = -Infinity;

    this._loopSfxSessionId = 0;
    this._loopSfxNode = null;
    this._loopSfxTimer = null;

    this.activeBgmTrack = null;
    this._deferredBgmTrack = null;
    this._bgmLoadingTrack = null;
    this._bgmSessionId = 0;
    this.bgmSourceNode = null;
    this._bgmActiveNodes = new Set();
    this._bgmSynthGain = null;
    this._bgmStopCleanupTimers = new Set();
    this._bgmLoopTimer = null;
    this.bgmSeqTimer = null;
    this.disposed = false;
  }

  ensureContext() {
    if (this.disposed) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = 1.0;
      this.masterGain.connect(ctx.destination);

      this.sfxGain = ctx.createGain();
      this.sfxGain.gain.value = this.sfxMuted ? 0 : this.sfxVolume;
      this.sfxGain.connect(this.masterGain);

      this.bgmGain = ctx.createGain();
      this.bgmGain.gain.value = this.bgmMuted ? 0 : this.bgmVolume;
      this.bgmGain.connect(this.masterGain);

      const len = Math.max(1, Math.floor((ctx.sampleRate || 44100) * 1.5));
      this.noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate || 44100);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    }
    return this.ctx;
  }

  async unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      try {
        await Promise.race([ctx.resume().catch(() => {}), wait(50)]);
      } catch (_err) {
        return false;
      }
    }
    const isRunning = ctx.state === "running";
    if (isRunning) this.resumeDeferredBgm();
    return isRunning;
  }

  async _resumeBriefly(ctx) {
    if (ctx.state === "suspended") {
      try {
        await Promise.race([ctx.resume().catch(() => {}), wait(25)]);
      } catch (_err) {
        return false;
      }
      return ctx.state === "running";
    }
    return true;
  }

  _bgmBusy() {
    return Boolean(this.bgmSourceNode || this._bgmActiveNodes.size > 0 || this.bgmSeqTimer);
  }

  _bgmStale(sessionId) {
    return sessionId !== this._bgmSessionId || this.disposed || this.bgmMuted;
  }

  _beginBgmSession(track) {
    this._bgmSessionId += 1;
    this._bgmLoadingTrack = track;
    return this._startBgmInternal(track, this._bgmSessionId);
  }

  resumeDeferredBgm(fallbackTrack = null) {
    if (this.disposed || this.bgmMuted) return false;
    if (!this.ctx || this.ctx.state !== "running") return false;
    let track = this._deferredBgmTrack || this.activeBgmTrack;
    if (!track && fallbackTrack && fallbackTrack !== "stop" && BGM_SLOTS.includes(fallbackTrack)) {
      track = fallbackTrack;
      this.activeBgmTrack = track;
    }
    if (!track) return false;
    this._deferredBgmTrack = null;
    if (this._bgmBusy() || this._bgmLoadingTrack === track) return true;
    this._beginBgmSession(track);
    return true;
  }

  setManifestAudio(slotUrlMap) {
    this.manifestAudio = {};
    this.decodedBuffers.clear();
    this.pendingLoads.clear();
    if (!slotUrlMap || typeof slotUrlMap !== "object") return;
    for (const [slot, url] of Object.entries(slotUrlMap)) {
      if (typeof url === "string" && url.trim()) this.manifestAudio[slot] = url.trim();
    }
    this._preloadCriticalSfx();
  }

  _preloadCriticalSfx() {
    if (this.disposed) return;
    for (const slot of CRITICAL_PRELOAD_SFX) {
      if (this.manifestAudio[slot] && !this.decodedBuffers.has(slot)) {
        this._loadCustomBuffer(slot).catch(() => {});
      }
    }
  }

  async _loadCustomBuffer(slot) {
    if (this.decodedBuffers.has(slot)) return this.decodedBuffers.get(slot);
    const url = this.manifestAudio[slot];
    if (!url) return null;
    if (this.pendingLoads.has(slot)) return this.pendingLoads.get(slot);

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const promise = (async () => {
      try {
        const resp = await fetch(url, { headers: this.getAuthHeaders() });
        if (!resp.ok) return null;
        const arr = await resp.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr.slice(0));
        this.decodedBuffers.set(slot, decoded);
        return decoded;
      } catch (_err) {
        return null;
      } finally {
        this.pendingLoads.delete(slot);
      }
    })();

    this.pendingLoads.set(slot, promise);
    return promise;
  }

  setSfxMuted(muted) {
    this.sfxMuted = Boolean(muted);
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxMuted ? 0 : this.sfxVolume, this.ctx.currentTime, 0.02);
    }
    if (this.sfxMuted) this.stopLoopSfx();
  }

  setBgmMuted(muted) {
    this.bgmMuted = Boolean(muted);
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(this.bgmMuted ? 0 : this.bgmVolume, this.ctx.currentTime, 0.04);
    }
    if (this.bgmMuted) {
      this._bgmSessionId += 1;
      this._bgmLoadingTrack = null;
      this._stopBgmInternal();
    } else if (this.activeBgmTrack) {
      this._beginBgmSession(this.activeBgmTrack);
    }
  }

  _resolveCustomSfxSlot(slot) {
    if (this.manifestAudio[slot]) return { resolved: slot, repeatTriple: false };
    // Never substitute another character's or generic voice clip
    if (VOICE_CALLOUT_RE.test(slot)) return null;
    for (const fb of SFX_FALLBACK_CHAIN[slot] || []) {
      if (this.manifestAudio[fb]) {
        return { resolved: fb, repeatTriple: slot === "gavel_triple" && fb === "gavel" };
      }
    }
    return null;
  }

  _playDecodedBuffer(ctx, buf, startOffsetSec, gainVal) {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = gainVal;
    src.connect(gain);
    gain.connect(this.sfxGain);
    src.start(ctx.currentTime + Math.max(0, startOffsetSec));
  }

  async playSfx(name, opts = {}) {
    if (this.disposed || this.sfxMuted || !name) return;

    const slot = String(name).toLowerCase();
    if (slot === "typewriter") {
      const nowMs = typeof performance !== "undefined" && typeof performance.now === "function"
        ? performance.now()
        : Date.now();
      if (nowMs - this._lastTypewriterMs < TYPEWRITER_DEBOUNCE_MS) return;
      this._lastTypewriterMs = nowMs;
    }

    const ctx = this.ensureContext();
    if (!ctx || !(await this._resumeBriefly(ctx)) || this.disposed || this.sfxMuted) return;

    const baseGain = typeof opts.gain === "number" ? opts.gain : 1.0;
    const gainVal = baseGain * getSfxGainMultiplier(slot);
    const delaySec = typeof opts.delaySec === "number" && Number.isFinite(opts.delaySec)
      ? Math.max(0, opts.delaySec)
      : 0;
    const fetchStartMs = typeof performance !== "undefined" && typeof performance.now === "function"
      ? performance.now()
      : Date.now();

    const customMatch = this._resolveCustomSfxSlot(slot);
    if (customMatch) {
      const buf = this.decodedBuffers.get(customMatch.resolved)
        || (await this._loadCustomBuffer(customMatch.resolved));
      if (buf && !this.disposed && !this.sfxMuted) {
        const nowMs = typeof performance !== "undefined" && typeof performance.now === "function"
          ? performance.now()
          : Date.now();
        const elapsedFetchSec = Math.max(0, (nowMs - fetchStartMs) / 1000);
        if (customMatch.repeatTriple) {
          const strikeWeights = [1.0, 0.96, 1.02];
          GAVEL_TRIPLE_OFFSETS_SEC.forEach((offsetSec, idx) => {
            const strikeDelay = Math.max(0, delaySec + offsetSec - elapsedFetchSec);
            this._playDecodedBuffer(ctx, buf, strikeDelay, gainVal * (strikeWeights[idx] || 1.0));
          });
        } else {
          this._playDecodedBuffer(ctx, buf, Math.max(0, delaySec - elapsedFetchSec), gainVal);
        }
        return;
      }
    }

    const outGain = ctx.createGain();
    outGain.gain.value = gainVal;
    outGain.connect(this.sfxGain);
    this._playSynthSfx(slot, ctx.currentTime + delaySec, outGain, opts);
  }

  _playSynthSfx(slot, now, out, opts) {
    if (own(SFX_SYNTH, slot)) {
      this[SFX_SYNTH[slot]](now, out);
    } else if (own(BLIP_SPECS, slot)) {
      const [freq, spread, type, dur, vol] = BLIP_SPECS[slot];
      this._synthBlip(now, freq + Math.random() * spread, type, dur, vol, out);
    } else if (slot === "gavel_triple") {
      for (const offsetSec of GAVEL_TRIPLE_OFFSETS_SEC) this._synthGavel(now + offsetSec, out);
    } else if (slot === "verdict_fanfare") {
      this._synthVerdictFanfare(now, opts.verdict || "NOT_GUILTY", out);
    } else {
      const callout = VOICE_CALLOUT_RE.exec(slot);
      if (callout) {
        const [, kind, charKey] = callout;
        const pitch = charKey ? CALLOUT_PITCH[charKey] || 0.92 : CALLOUT_PITCH.defender;
        this._synthCallout(now, kind, pitch, out);
      } else {
        this._synthBlip(now, 500, "triangle", 0.04, 0.2, out);
      }
    }
  }

  async startLoopSfx(slot, opts = {}) {
    this.stopLoopSfx();
    const sessionId = this._loopSfxSessionId;
    if (this.disposed || this.sfxMuted || !slot) return;
    const stale = () => sessionId !== this._loopSfxSessionId || this.disposed || this.sfxMuted;

    const norm = String(slot).toLowerCase();
    const ctx = this.ensureContext();
    if (!ctx || !(await this._resumeBriefly(ctx)) || stale()) return;

    const baseGain = typeof opts.gain === "number" ? opts.gain : 1.0;
    const gainVal = baseGain * getSfxGainMultiplier(norm);

    const customMatch = this._resolveCustomSfxSlot(norm);
    if (customMatch) {
      const buf = this.decodedBuffers.get(customMatch.resolved)
        || (await this._loadCustomBuffer(customMatch.resolved));
      if (stale()) return;
      if (buf) {
        const bounds = findTrimmedLoopBounds(buf);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.loopStart = bounds.loopStart;
        src.loopEnd = bounds.loopEnd > bounds.loopStart ? bounds.loopEnd : buf.duration;

        const gain = ctx.createGain();
        gain.gain.value = gainVal;
        src.connect(gain);
        gain.connect(this.sfxGain);

        const entry = { src, gain };
        this._loopSfxNode = entry;
        src.onended = () => {
          if (this._loopSfxNode === entry) this._loopSfxNode = null;
          disconnect(src, gain);
        };
        src.start(ctx.currentTime, bounds.loopStart);
        return;
      }
    }

    if (stale()) return;

    const loopGain = ctx.createGain();
    loopGain.gain.value = gainVal;
    loopGain.connect(this.sfxGain);
    this._loopSfxNode = { src: null, gain: loopGain };

    const scheduleSynthCycle = () => {
      if (stale() || !this.ctx) return;
      if (this.ctx.state === "running") this._synthGalleryMurmur(this.ctx.currentTime, loopGain);
      this._loopSfxTimer = setTimeout(scheduleSynthCycle, 920);
    };
    scheduleSynthCycle();
  }

  stopLoopSfx() {
    this._loopSfxSessionId += 1;
    if (this._loopSfxTimer) {
      clearTimeout(this._loopSfxTimer);
      this._loopSfxTimer = null;
    }
    if (this._loopSfxNode) {
      const { src, gain } = this._loopSfxNode;
      this._loopSfxNode = null;
      if (src) {
        tryDo(() => {
          src.onended = null;
          src.stop();
          src.disconnect();
        });
      }
      tryDo(() => {
        if (this.ctx) gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.disconnect();
      });
    }
  }

  playBlipForSpeaker(speaker, textStyle, characterId = null) {
    if (textStyle === "intro_stamp") {
      this.playSfx("typewriter");
      return;
    }
    const normChar = characterId ? String(characterId).toLowerCase() : "";
    if (speaker === "judge") {
      this.playSfx("blip_judge");
    } else if (speaker === "narrator" || speaker === "co_counsel" || FEMALE_CHARACTER_IDS.has(normChar)) {
      this.playSfx("blip_female");
    } else {
      this.playSfx("blip_male");
    }
  }

  _resolveCustomBgmSlot(trackName) {
    if (this.manifestAudio[trackName]) return trackName;
    const fb = BGM_CROSS_FALLBACK[trackName];
    return fb && this.manifestAudio[fb] ? fb : null;
  }

  async setBgmTrack(trackName) {
    if (trackName === "stop") {
      this.stopBgm();
      return;
    }
    const normalized = trackName && BGM_SLOTS.includes(trackName) ? trackName : null;
    if (
      normalized &&
      normalized === this.activeBgmTrack &&
      (this._bgmLoadingTrack === normalized || this._bgmBusy())
    ) {
      return;
    }

    this._bgmSessionId += 1;
    const sessionId = this._bgmSessionId;
    this.activeBgmTrack = normalized;
    this._deferredBgmTrack = null;
    this._bgmLoadingTrack = normalized;
    this._stopBgmInternal();

    if (!normalized || this.bgmMuted || this.disposed) {
      this._bgmLoadingTrack = null;
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) {
      this._bgmLoadingTrack = null;
      return;
    }
    if (ctx.state === "suspended") {
      this._deferredBgmTrack = normalized;
      let resumePromise = null;
      try {
        resumePromise = ctx.resume();
      } catch (_err) {
        if (sessionId === this._bgmSessionId) this._bgmLoadingTrack = null;
        return;
      }
      const thenable = Boolean(resumePromise) && typeof resumePromise.then === "function";
      if (thenable) await Promise.race([resumePromise.catch(() => {}), wait(25)]);
      if (this._bgmStale(sessionId)) return;
      if (ctx.state !== "running") {
        this._bgmLoadingTrack = null;
        if (thenable) {
          resumePromise
            .then(() => {
              if (
                !this._bgmStale(sessionId) &&
                this.ctx === ctx &&
                ctx.state === "running" &&
                this.activeBgmTrack === normalized &&
                !this._bgmBusy() &&
                !this._bgmLoadingTrack
              ) {
                this._deferredBgmTrack = null;
                this._bgmLoadingTrack = normalized;
                this._startBgmInternal(normalized, sessionId);
              }
            })
            .catch(() => {});
        }
        return;
      }
      this._deferredBgmTrack = null;
    }
    if (this._bgmStale(sessionId)) return;
    await this._startBgmInternal(normalized, sessionId);
  }

  stopBgm() {
    this._bgmSessionId += 1;
    this.activeBgmTrack = null;
    this._deferredBgmTrack = null;
    this._bgmLoadingTrack = null;
    this._stopBgmInternal({ immediate: false });
  }

  _later(ms, fn) {
    const tid = setTimeout(() => {
      this._bgmStopCleanupTimers.delete(tid);
      fn();
    }, ms);
    this._bgmStopCleanupTimers.add(tid);
  }

  _rampDown(gain, now, sec) {
    const cur = Number.isFinite(gain.gain.value) ? gain.gain.value : 1.0;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(cur, now);
    gain.gain.linearRampToValueAtTime(0.0, now + sec);
  }

  _stopBgmInternal({ immediate = false } = {}) {
    if (this._bgmLoopTimer) {
      clearTimeout(this._bgmLoopTimer);
      this._bgmLoopTimer = null;
    }
    if (this.bgmSeqTimer) {
      clearInterval(this.bgmSeqTimer);
      this.bgmSeqTimer = null;
    }

    const canSoftCut = !immediate && Boolean(this.ctx) && this.ctx.state === "running" && Number.isFinite(this.ctx.currentTime);
    const cutSec = canSoftCut ? BGM_HARD_STOP_SEC : 0;
    const now = this.ctx && Number.isFinite(this.ctx.currentTime) ? this.ctx.currentTime : 0;

    const synth = this._bgmSynthGain;
    this._bgmSynthGain = null;
    if (synth) {
      let soft = false;
      if (cutSec > 0 && synth.gain) {
        try {
          this._rampDown(synth, now, cutSec);
          this._later(Math.ceil((cutSec + 0.02) * 1000), () => disconnect(synth));
          soft = true;
        } catch (_err) {
          // fall through to immediate disconnect
        }
      }
      if (!soft) disconnect(synth);
    }

    const activeEntries = Array.from(this._bgmActiveNodes);
    this._bgmActiveNodes.clear();
    this.bgmSourceNode = null;

    for (const { src, gain } of activeEntries) {
      if (cutSec > 0 && gain && gain.gain) {
        try {
          this._rampDown(gain, now, cutSec);
          const cleanup = () => {
            tryDo(() => {
              src.onended = null;
              src.disconnect();
            });
            disconnect(gain);
          };
          src.onended = cleanup;
          src.stop(now + cutSec + 0.005);
          this._later(Math.ceil((cutSec + 0.04) * 1000), cleanup);
          continue;
        } catch (_err) {
          // fall through to immediate stop
        }
      }
      tryDo(() => {
        src.onended = null;
        src.stop();
        src.disconnect();
      });
      disconnect(gain);
    }
  }

  _getBgmLoopMeta(buf) {
    let meta = this._bgmLoopMeta.get(buf);
    if (!meta) {
      meta = analyzeBgmLoop(buf);
      this._bgmLoopMeta.set(buf, meta);
    }
    return meta;
  }

  _registerBgmVoice(src, gain) {
    const entry = { src, gain };
    this._bgmActiveNodes.add(entry);
    this.bgmSourceNode = src;
    src.onended = () => {
      this._bgmActiveNodes.delete(entry);
      if (this.bgmSourceNode === src) this.bgmSourceNode = null;
      disconnect(src, gain);
    };
  }

  _startCrossfadeLoop(ctx, buf, meta, sessionId, voiceGain = 1.0) {
    const { loopStart, loopEnd, fadeSec } = meta;
    const stepDur = Math.max(0.5, loopEnd - loopStart - fadeSec);
    const playDur = Math.min(buf.duration - loopStart, loopEnd - loopStart + fadeSec);
    const scaledFadeIn = EQUAL_POWER_CURVES.fadeIn.map((v) => v * voiceGain);
    const scaledFadeOut = EQUAL_POWER_CURVES.fadeOut.map((v) => v * voiceGain);

    const scheduleVoice = (startAt, isFirst) => {
      if (this._bgmStale(sessionId)) return;

      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();

      if (isFirst) {
        gain.gain.setValueAtTime(voiceGain, startAt);
      } else {
        gain.gain.setValueAtTime(0.0, startAt);
        gain.gain.setValueCurveAtTime(scaledFadeIn, startAt, fadeSec);
      }

      const fadeOutAt = startAt + stepDur;
      gain.gain.setValueCurveAtTime(scaledFadeOut, fadeOutAt, fadeSec);

      src.connect(gain);
      gain.connect(this.bgmGain);
      this._registerBgmVoice(src, gain);

      const voiceDur = Math.min(
        buf.duration - loopStart,
        Math.max(stepDur + fadeSec + 0.02, Math.min(playDur, stepDur + fadeSec + 0.05)),
      );
      src.start(startAt, loopStart, voiceDur);

      const leadMs = Math.max(60, Math.round((fadeOutAt - ctx.currentTime - Math.min(0.6, stepDur * 0.25)) * 1000));
      this._bgmLoopTimer = setTimeout(() => {
        if (this._bgmStale(sessionId)) return;
        scheduleVoice(Math.max(ctx.currentTime + 0.01, fadeOutAt), false);
      }, leadMs);
    };

    scheduleVoice(ctx.currentTime, true);
  }

  async _startBgmInternal(trackName, sessionId = this._bgmSessionId) {
    if (this._bgmStale(sessionId)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const stale = () => this._bgmStale(sessionId) || this.activeBgmTrack !== trackName;

    const customSlot = this._resolveCustomBgmSlot(trackName);
    if (customSlot) {
      const buf = this.decodedBuffers.get(customSlot) || (await this._loadCustomBuffer(customSlot));
      if (stale()) return;
      if (buf) {
        this._stopBgmInternal();
        this._bgmLoadingTrack = null;

        const meta = this._getBgmLoopMeta(buf);
        const normGain = typeof meta.normalizeGain === "number" ? meta.normalizeGain : 1.0;
        const voiceGain = normGain * getBgmGainMultiplier(trackName);
        if (meta.hasFadeOut && meta.fadeSec > 0.1) {
          this._startCrossfadeLoop(ctx, buf, meta, sessionId, voiceGain);
        } else {
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          src.loopStart = meta.loopStart;
          src.loopEnd = meta.loopEnd > meta.loopStart ? meta.loopEnd : buf.duration;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(voiceGain, ctx.currentTime);
          src.connect(gain);
          gain.connect(this.bgmGain);
          this._registerBgmVoice(src, gain);
          src.start(ctx.currentTime, meta.loopStart);
        }
        return;
      }
    }

    if (stale()) return;

    this._stopBgmInternal();
    this._bgmLoadingTrack = null;

    const seqData = BGM_SEQUENCES[trackName] || MODERATO_SEQ;
    const stepMs = (60000 / seqData.bpm) / (seqData.subdiv || 2);
    const isHighEnergy = ["bgm_pursuit", "bgm_pursuit_var", "bgm_allegro", "bgm_objection"].includes(trackName);
    const isSuspense = trackName === "bgm_suspense" || trackName === "bgm_lobby";
    const isTruth = trackName === "bgm_truth";
    const isReminiscence = trackName === "bgm_reminiscence";
    const trackMult = getBgmGainMultiplier(trackName);
    let step = 0;

    const synthGain = ctx.createGain();
    synthGain.gain.setValueAtTime(1.0, ctx.currentTime);
    synthGain.connect(this.bgmGain);
    this._bgmSynthGain = synthGain;

    const tick = () => {
      if (stale()) {
        if (sessionId === this._bgmSessionId) this._stopBgmInternal();
        return;
      }
      if (!this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const i = step % seqData.bass.length;
      const dur = (stepMs / 1000) * 0.92;
      const voice = (note, type, durMul, vol) =>
        this._synthBgmVoice(now, midiHz(note), type, dur * durMul, vol * trackMult, synthGain);
      const hat = (vol) => this._noise(synthGain, now, vol * trackMult, 0.035, 0.04, "highpass", 6500);

      const bNote = seqData.bass[i];
      if (bNote) {
        voice(bNote, "triangle", isReminiscence ? 1.85 : 1.15, isReminiscence ? 0.28 : isSuspense ? 0.34 : 0.38);
      }
      const aNote = seqData.arp[i];
      if (aNote) {
        if (isReminiscence) {
          voice(aNote, "sine", 1.45, 0.13);
        } else if (isTruth) {
          voice(aNote, "triangle", 0.85, 0.14);
          if (i % 4 === 0) voice(aNote + 12, "sine", 1.1, 0.07);
        } else {
          voice(aNote, isSuspense ? "triangle" : "square", 0.65, isSuspense ? 0.11 : 0.14);
        }
      }
      const lNote = seqData.lead[i];
      if (lNote) {
        if (isReminiscence) {
          voice(lNote, "triangle", 1.8, 0.18);
          voice(lNote + 12, "sine", 1.25, 0.06);
        } else if (isTruth) {
          voice(lNote, "sawtooth", 1.45, 0.19);
          voice(lNote + 12, "sine", 0.9, 0.065);
        } else {
          voice(lNote, isSuspense ? "triangle" : "sawtooth", 1.4, isSuspense ? 0.17 : 0.2);
        }
      }
      if (!isSuspense && !isReminiscence) {
        if (i % 4 === 0) {
          this._tone(synthGain, "sine", now, 120, (isTruth ? 0.28 : 0.32) * trackMult, 0.09, { to: [42, 0.08], stop: 0.1 });
        } else if (i % 4 === 2) {
          hat(isTruth ? 0.09 : 0.12);
        } else if (isHighEnergy && i % 2 === 1) {
          hat(trackName === "bgm_pursuit_var" ? 0.07 : 0.055);
        }
      } else if (trackName === "bgm_suspense" && i % 2 === 0) {
        hat(0.045);
      }

      step = (step + 1) % seqData.bass.length;
    };

    tick();
    this.bgmSeqTimer = setInterval(tick, stepMs);
  }

  _tone(dest, type, t, f, vol, end, o = {}) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const floor = o.floor || 0.001;
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to[0], t + o.to[1]);
    if (o.atk) {
      gain.gain.setValueAtTime(floor, t);
      gain.gain.linearRampToValueAtTime(vol, t + o.atk);
    } else {
      gain.gain.setValueAtTime(vol, t);
    }
    gain.gain.exponentialRampToValueAtTime(floor, t + end);
    if (o.lp) {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(o.lp[0], t);
      if (o.lp[1]) filter.frequency.exponentialRampToValueAtTime(o.lp[1], t + o.lp[2]);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + (o.stop === undefined ? end + 0.02 : o.stop));
  }

  _noise(dest, t, vol, end, stop, type, f, q, to) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = this.noiseBuffer;
    filter.type = type;
    filter.frequency.setValueAtTime(f, t);
    if (q) filter.Q.setValueAtTime(q, t);
    if (to) filter.frequency.exponentialRampToValueAtTime(to[0], t + to[1]);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + end);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(t);
    src.stop(t + stop);
  }

  _synthBgmVoice(time, freq, type, dur, vol, dest = this.bgmGain) {
    this._tone(dest, type, time, freq, vol, Math.max(0.04, dur), {
      floor: 0.0001,
      atk: 0.01,
      lp: [type === "sawtooth" ? 2100 : 1600],
      stop: Math.max(0.05, dur + 0.02),
    });
  }

  _synthTypewriterClick(time, dest = this.sfxGain) {
    this._tone(dest, "square", time, 1750 + Math.random() * 260, 0.24, 0.028, { to: [420, 0.024], stop: 0.032 });
    this._noise(dest, time, 0.28, 0.022, 0.026, "bandpass", 3400, 2.0);
  }

  _synthBlip(time, freq, type, dur, vol, dest = this.sfxGain) {
    this._tone(dest, type, time, freq, vol, dur, { to: [freq * 0.94, dur], atk: 0.004, lp: [2400], stop: dur + 0.01 });
  }

  _synthDeskSlam(time, dest = this.sfxGain) {
    this._tone(dest, "triangle", time, 145, 0.95, 0.24, { to: [34, 0.2], stop: 0.26 });
    this._noise(dest, time, 0.75, 0.14, 0.16, "bandpass", 920, 1.1);
  }

  _synthGavel(time, dest = this.sfxGain) {
    const strike = (t, scale) => {
      for (const [freq, vol] of [[780, 0.55], [1540, 0.35], [160, 0.5]]) {
        this._tone(dest, freq < 200 ? "sine" : "triangle", t, freq, vol * scale, 0.11, { to: [freq * 0.78, 0.09], stop: 0.12 });
      }
      this._noise(dest, t, 0.55 * scale, 0.055, 0.065, "bandpass", 1850, 2.2);
    };
    strike(time, 1.0);
    strike(time + 0.095, 0.22);
  }

  _synthCallout(time, kind, pitchScale = 1.0, dest = this.sfxGain) {
    const freqs = CALLOUT_CHORDS[kind] || CALLOUT_CHORDS.objection;
    freqs.forEach((base, idx) => {
      const f = base * pitchScale;
      this._tone(dest, idx % 2 === 0 ? "sawtooth" : "square", time, f * 0.94, 0.22, 0.4, {
        to: [f, 0.035],
        atk: 0.014,
        lp: [3800, 1250, 0.36],
        stop: 0.42,
      });
    });
    const top = freqs[freqs.length - 1];
    this._tone(dest, "triangle", time, top * 2 * pitchScale, 0.18, 0.18, { to: [top * 1.5 * pitchScale, 0.14], atk: 0.01, stop: 0.2 });
    this._synthDeskSlam(time, dest);
  }

  _synthTestimonyStart(time, dest = this.sfxGain) {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((freq, idx) => {
      this._tone(dest, idx === notes.length - 1 ? "triangle" : "sawtooth", time + idx * 0.055, freq, 0.22, 0.34, {
        atk: 0.015,
        lp: [3200],
        stop: 0.36,
      });
    });
  }

  _synthEvidencePresent(time, dest = this.sfxGain) {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this._tone(dest, "triangle", time + idx * 0.045, freq, 0.32, 0.24, { atk: 0.01 });
    });
  }

  _synthEvidenceAdded(time, dest = this.sfxGain) {
    const notes = [1046.5, 1318.51, 1567.98, 2093.0, 2637.02];
    notes.forEach((freq, idx) => {
      const t = time + idx * 0.036;
      const isLast = idx === notes.length - 1;
      const dur = isLast ? 0.42 : 0.22;
      const peak = isLast ? 0.28 : 0.20;
      this._tone(dest, "sine", t, freq, peak, dur, { atk: 0.008 });
      this._tone(dest, "triangle", t, freq * 1.5, peak, dur, { atk: 0.008 });
    });
  }

  _synthRealization(time, dest = this.sfxGain) {
    this._tone(dest, "sawtooth", time, 138, 0.42, 0.18, { to: [52, 0.16] });
    this._tone(dest, "sine", time + 0.04, 1318.5, 0.36, 0.41, { to: [1568.0, 0.08], atk: 0.02, stop: 0.44 });
  }

  _synthDamage(time, dest = this.sfxGain) {
    this._tone(dest, "sawtooth", time, 340, 0.45, 0.38, { to: [72, 0.34], stop: 0.4 });
    this._tone(dest, "square", time, 318, 0.45, 0.38, { to: [64, 0.34], stop: 0.4 });
    this._noise(dest, time, 0.55, 0.28, 0.3, "lowpass", 2200, 0, [300, 0.28]);
  }

  _synthGalleryMurmur(time, dest = this.sfxGain) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    for (const [freq, q, vol] of [[520, 3.2, 0.22], [1120, 4.0, 0.16], [1950, 5.0, 0.08]]) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(freq, time);
      bp.frequency.linearRampToValueAtTime(freq * 1.15, time + 0.45);
      bp.frequency.linearRampToValueAtTime(freq * 0.9, time + 1.05);
      bp.Q.setValueAtTime(q, time);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.25);
      g.gain.linearRampToValueAtTime(vol * 0.8, time + 0.72);
      g.gain.exponentialRampToValueAtTime(0.001, time + 1.15);

      n.connect(bp);
      bp.connect(g);
      g.connect(dest);
      n.start(time);
      n.stop(time + 1.2);
    }
  }

  _synthVerdictSlam(time, dest = this.sfxGain) {
    this._tone(dest, "sine", time, 115, 1.0, 0.44, { to: [32, 0.35], stop: 0.48 });
    this._tone(dest, "sawtooth", time, 220, 0.45, 0.3, { to: [68, 0.24], stop: 0.32 });
    this._noise(dest, time, 0.75, 0.3, 0.34, "lowpass", 1600, 0, [260, 0.28]);
  }

  _synthVerdictFanfare(time, verdict, dest = this.sfxGain) {
    const upper = String(verdict || "").toUpperCase();
    let progression = FANFARES.not_guilty;
    if (upper === "BLOCK" || upper === "GUILTY") progression = FANFARES.guilty;
    else if (upper === "FIX_FIRST" || upper === "CONTINUANCE") progression = FANFARES.continuance;

    for (const [offset, dur, notes] of progression) {
      for (const freq of notes) {
        this._tone(dest, "sawtooth", time + offset, freq, 0.16, dur, { atk: 0.02, lp: [2800], stop: dur + 0.03 });
      }
    }
  }

  dispose() {
    this.disposed = true;
    this.stopLoopSfx();
    for (const tid of this._bgmStopCleanupTimers) clearTimeout(tid);
    this._bgmStopCleanupTimers.clear();
    this._stopBgmInternal({ immediate: true });
    if (this.ctx) {
      tryDo(() => this.ctx.close());
      this.ctx = null;
    }
    this.decodedBuffers.clear();
    this.pendingLoads.clear();
  }
}

if (typeof window !== "undefined") {
  window.AceAttorneyAudio = CourtroomAudio;
}
