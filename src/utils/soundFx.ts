import { EffectCode } from '../types/game';

export type SoundCategory =
  | 'cardDraw'
  | 'cardMulligan'
  | 'cardSlam'
  | 'tackle'
  | 'unitKo'
  | 'abilityProvocar'
  | 'abilityCarga'
  | 'abilityGrito'
  | 'abilityEstertor'
  | 'legendarySummon'
  | 'turnStart'
  | 'turnEnd'
  | 'coachOrder'
  | 'uiTap'
  | 'whistleKickoff'
  | 'whistleFinal'
  | 'gol'
  | 'crowdCheer'
  | 'victory'
  | 'defeat';

export const SOUND_SAMPLE_POOLS: Record<SoundCategory, readonly string[]> = {
  cardDraw: ['/audio/card_draw_1.mp3', '/audio/card_draw_2.mp3', '/audio/card_draw_3.mp3'],
  cardMulligan: ['/audio/card_mulligan.mp3'],
  cardSlam: ['/audio/card_slam_1.mp3', '/audio/card_slam_2.mp3', '/audio/card_slam_3.mp3'],
  tackle: ['/audio/tackle_1.mp3', '/audio/tackle_2.mp3', '/audio/tackle_3.mp3'],
  unitKo: ['/audio/unit_ko_1.mp3', '/audio/unit_ko_2.mp3'],
  abilityProvocar: ['/audio/ability_provocar.mp3'],
  abilityCarga: ['/audio/ability_carga.mp3'],
  abilityGrito: ['/audio/ability_grito.mp3'],
  abilityEstertor: ['/audio/ability_estertor.mp3'],
  legendarySummon: ['/audio/legendary_summon.mp3'],
  turnStart: ['/audio/turn_start.mp3'],
  turnEnd: ['/audio/turn_end.mp3'],
  coachOrder: ['/audio/coach_order.mp3'],
  uiTap: ['/audio/ui_tap.mp3'],
  whistleKickoff: ['/audio/whistle_kickoff.mp3'],
  whistleFinal: ['/audio/whistle_final.mp3'],
  gol: ['/audio/gol_celebration.mp3'],
  crowdCheer: ['/audio/crowd_cheer.mp3'],
  victory: ['/audio/victory_fanfare.mp3'],
  defeat: ['/audio/defeat_whistle.mp3'],
};

const AMBIENT_LOOP_URL = '/audio/stadium_ambient.mp3';

export function resolveAbilitySoundCategory(effect: EffectCode): SoundCategory | null {
  switch (effect) {
    case 'E1':
      return 'abilityProvocar';
    case 'E2':
      return 'abilityCarga';
    case 'E3':
    case 'E4':
    case 'E5':
    case 'E7':
      return 'abilityGrito';
    case 'E6':
      return 'abilityEstertor';
    case 'E0':
    default:
      return null;
  }
}

export function pickVariationSample(
  pool: readonly string[],
  lastPlayedUrl?: string,
  rng: () => number = Math.random,
): string {
  if (pool.length <= 1) return pool[0] ?? '';
  const candidates =
    lastPlayedUrl && pool.length > 1 ? pool.filter((u) => u !== lastPlayedUrl) : pool;
  const list = candidates.length > 0 ? candidates : pool;
  const idx = Math.min(list.length - 1, Math.floor(rng() * list.length));
  return list[idx] ?? list[0];
}

export function clampAmbientVolume(vol?: number): number {
  if (typeof vol !== 'number' || Number.isNaN(vol)) return 0.45;
  return Math.max(0, Math.min(1, vol));
}

let audioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;
const rawByteCache = new Map<string, ArrayBuffer>();
const inflightFetches = new Map<string, Promise<ArrayBuffer | null>>();
const decodedBuffers = new Map<string, AudioBuffer>();
const inflightDecodes = new Map<string, Promise<AudioBuffer | null>>();
const lastPickedByCategory = new Map<SoundCategory, string>();
let preloadAllStarted = false;
let gestureListenerAttached = false;
let hasUserGesture = false;

// Continuous ambient stadium loop state
let ambientSource: AudioBufferSourceNode | null = null;
let ambientGain: GainNode | null = null;
let ambientShouldPlay = false;
let ambientTargetGain = 0.2;

function attachGestureUnlockListener() {
  if (gestureListenerAttached || typeof window === 'undefined') return;
  gestureListenerAttached = true;
  const unlock = () => {
    hasUserGesture = true;
    const ctx = getCtx();
    if (ctx) {
      // Decode any pre-fetched MP3 bytes immediately once unlocked
      for (const [url] of rawByteCache) {
        if (!decodedBuffers.has(url)) {
          void loadAudioBuffer(url);
        }
      }
      if (ambientShouldPlay && !ambientSource) {
        ensureAmbientRunning();
      }
    }
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
    window.removeEventListener('click', unlock, true);
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  window.addEventListener('click', unlock, true);
}

function getCtx(allowCreateWithoutGesture = false): AudioContext | null {
  if (typeof window === 'undefined') return null;
  attachGestureUnlockListener();
  if (!audioCtx) {
    if (!hasUserGesture && !allowCreateWithoutGesture) {
      return null;
    }
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctor) {
      audioCtx = new Ctor();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

async function fetchRawAudioBytes(url: string): Promise<ArrayBuffer | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return null;
  if (window.location?.protocol === 'file:') return null;
  const cached = rawByteCache.get(url);
  if (cached) return cached;
  const existing = inflightFetches.get(url);
  if (existing) return existing;

  const task = fetch(url)
    .then(async (res) => {
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      rawByteCache.set(url, arr);
      return arr;
    })
    .catch(() => null)
    .finally(() => {
      inflightFetches.delete(url);
    });

  inflightFetches.set(url, task);
  return task;
}

async function loadAudioBuffer(
  url: string,
  allowCreateWithoutGesture = false,
): Promise<AudioBuffer | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return null;
  if (window.location?.protocol === 'file:') return null;
  const cached = decodedBuffers.get(url);
  if (cached) return cached;
  const existing = inflightDecodes.get(url);
  if (existing) return existing;

  const ctx = getCtx(allowCreateWithoutGesture);
  if (!ctx) {
    void fetchRawAudioBytes(url);
    return null;
  }

  const task = (async () => {
    const raw = await fetchRawAudioBytes(url);
    if (!raw) return null;
    try {
      // Pass a slice copy because decodeAudioData detaches the ArrayBuffer
      const decoded = await ctx.decodeAudioData(raw.slice(0));
      decodedBuffers.set(url, decoded);
      return decoded;
    } catch {
      return null;
    }
  })().finally(() => {
    inflightDecodes.delete(url);
  });

  inflightDecodes.set(url, task);
  return task;
}

function warmPreloadAllSamples() {
  if (preloadAllStarted || typeof window === 'undefined') return;
  if (window.location?.protocol === 'file:') return;
  preloadAllStarted = true;
  attachGestureUnlockListener();
  const urls = new Set<string>([
    AMBIENT_LOOP_URL,
    '/assets/aistudio/tatatatan_9770af3e.mp3',
    '/assets/aistudio/cvitanich_05bd0f87.mp3',
    '/assets/spells/kiosco-hechizo-martiiin.mp3',
    '/assets/spells/kiosco-hechizo-kiko-zona-sur.mp3',
    '/assets/spells/kiosco-hechizo-cerrar-estadio.mp3',
    '/assets/spells/kiosco-hechizo-estamos-en-la-b.mp3',
    '/assets/spells/kiosco-hechizo-a-la-cancha-bobo.mp3',
    '/assets/spells/kiosco-hechizo-15-pesos-paty.mp3',
    '/assets/spells/kiosco-hechizo-fantino-espartano.mp3',
    '/assets/spells/kiosco-hechizo-el-vasco-pochoclos.mp3',
    '/assets/spells/kiosco-hechizo-te-bailo-tevez.mp3',
    '/assets/spells/kiosco-hechizo-perdiste-catolica.mp3',
  ]);
  for (const list of Object.values(SOUND_SAMPLE_POOLS)) {
    for (const u of list) urls.add(u);
  }
  for (const url of urls) {
    if (hasUserGesture) {
      void loadAudioBuffer(url);
    } else {
      void fetchRawAudioBytes(url);
    }
  }
}

function playDecodedBuffer(
  buffer: AudioBuffer,
  options: { volume?: number; pitchJitter?: number; delaySec?: number } = {},
) {
  const ctx = getCtx();
  if (!ctx) return;
  const { volume = 0.72, pitchJitter = 0.05, delaySec = 0 } = options;

  const src = ctx.createBufferSource();
  src.buffer = buffer;
  if (pitchJitter > 0) {
    src.playbackRate.value = 1 + (Math.random() * 2 - 1) * pitchJitter;
  }

  const gain = ctx.createGain();
  gain.gain.value = volume;

  src.connect(gain);
  gain.connect(ctx.destination);
  src.start(ctx.currentTime + delaySec);
}

function playSampleOrFallback(
  category: SoundCategory,
  fallbackFn: () => void,
  options: { volume?: number; pitchJitter?: number; delaySec?: number } = {},
) {
  warmPreloadAllSamples();
  const pool = SOUND_SAMPLE_POOLS[category];
  const chosen = pickVariationSample(pool, lastPickedByCategory.get(category));
  lastPickedByCategory.set(category, chosen);

  const cached = decodedBuffers.get(chosen);
  if (cached) {
    playDecodedBuffer(cached, options);
    return;
  }

  // Trigger decode for subsequent triggers, and play lightweight fallback right now
  void loadAudioBuffer(chosen);
  fallbackFn();
}

/* ---------- Procedural Fallbacks (used only during very first millisecond or standalone file://) ---------- */

function playFilteredNoise(params: {
  duration: number;
  volume: number;
  filterType: BiquadFilterType;
  startFreq: number;
  endFreq?: number;
  q?: number;
  delaySec?: number;
}) {
  const ctx = getCtx();
  if (!ctx) return;
  const start = ctx.currentTime + (params.delaySec ?? 0);
  const src = ctx.createBufferSource();
  src.buffer = getPinkNoiseBuffer(ctx);
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = params.filterType;
  filter.frequency.setValueAtTime(params.startFreq, start);
  if (params.endFreq !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(40, params.endFreq),
      start + params.duration,
    );
  }
  filter.Q.value = params.q ?? 1.1;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(params.volume, start + Math.min(0.012, params.duration * 0.4));
  gain.gain.exponentialRampToValueAtTime(0.0008, start + params.duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(start, Math.random() * 0.9);
  src.stop(start + params.duration + 0.03);
}

function playWarmTone(params: {
  freq: number;
  endFreq?: number;
  duration: number;
  type?: OscillatorType;
  volume?: number;
  delaySec?: number;
  lowpassFreq?: number;
}) {
  const ctx = getCtx();
  if (!ctx) return;
  const start = ctx.currentTime + (params.delaySec ?? 0);
  const osc = ctx.createOscillator();
  osc.type = params.type ?? 'sine';
  osc.frequency.setValueAtTime(params.freq, start);
  if (params.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(32, params.endFreq), start + params.duration);
  }
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = params.lowpassFreq ?? 2200;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(params.volume ?? 0.08, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0008, start + params.duration);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + params.duration + 0.03);
}

function playRefereeWhistleFallback(duration = 0.25, delaySec = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(2680, start);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(0.045, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0006, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/* ---------- Ambient Stadium Crowd Loop ---------- */

function ensureAmbientRunning() {
  if (!ambientShouldPlay) return;
  const ctx = getCtx();
  if (!ctx) return;
  const buf = decodedBuffers.get(AMBIENT_LOOP_URL);
  if (!buf) {
    void loadAudioBuffer(AMBIENT_LOOP_URL).then((loaded) => {
      if (loaded && ambientShouldPlay && !ambientSource) {
        ensureAmbientRunning();
      }
    });
    return;
  }
  if (ambientSource) return;

  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(ambientTargetGain, ctx.currentTime + 1.2);

  src.connect(gain);
  gain.connect(ctx.destination);
  src.start();

  ambientSource = src;
  ambientGain = gain;
}

let activePreviewStop: (() => void) | null = null;

export const soundFx = {
  preload() {
    warmPreloadAllSamples();
  },

  syncAmbientStadium(enabled: boolean, volume = 0.45) {
    const clamped = clampAmbientVolume(volume);
    // Keep background murmur warm & non-fatiguing (max ~0.32 gain at 100%)
    ambientTargetGain = enabled ? clamped * 0.32 : 0;
    ambientShouldPlay = enabled && clamped > 0.01;

    if (!ambientShouldPlay) {
      if (ambientGain && audioCtx) {
        try {
          ambientGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.18);
        } catch {
          // ignore
        }
      }
      if (ambientSource) {
        const srcToStop = ambientSource;
        ambientSource = null;
        ambientGain = null;
        window.setTimeout(() => {
          try {
            srcToStop.stop();
          } catch {
            // ignore
          }
        }, 350);
      }
      return;
    }

    ensureAmbientRunning();
    if (ambientGain && audioCtx) {
      try {
        ambientGain.gain.setTargetAtTime(ambientTargetGain, audioCtx.currentTime, 0.25);
      } catch {
        // ignore
      }
    }
  },

  duckAmbient(factor = 0.35, durationMs = 1500) {
    if (!ambientGain || !audioCtx || !ambientShouldPlay) return;
    const now = audioCtx.currentTime;
    try {
      ambientGain.gain.cancelScheduledValues(now);
      ambientGain.gain.setTargetAtTime(ambientTargetGain * factor, now, 0.08);
      ambientGain.gain.setTargetAtTime(
        ambientTargetGain,
        now + durationMs / 1000,
        0.4,
      );
    } catch {
      // ignore
    }
  },

  kickoff(enabled: boolean) {
    if (!enabled) return;
    playSampleOrFallback(
      'whistleKickoff',
      () => playRefereeWhistleFallback(0.45),
      { volume: 0.65, pitchJitter: 0.02 },
    );
  },

  cardDraw(enabled: boolean) {
    if (!enabled) return;
    playSampleOrFallback(
      'cardDraw',
      () =>
        playFilteredNoise({
          duration: 0.09,
          volume: 0.08,
          filterType: 'bandpass',
          startFreq: 2400,
          endFreq: 1200,
        }),
      { volume: 0.72, pitchJitter: 0.06 },
    );
  },

  summon(enabled: boolean, isHighRarity = false, effect?: EffectCode) {
    if (!enabled) return;
    if (isHighRarity) {
      playSampleOrFallback(
        'legendarySummon',
        () => {
          playWarmTone({ freq: 145, endFreq: 48, duration: 0.16, volume: 0.18 });
          playWarmTone({ freq: 392, duration: 0.3, type: 'triangle', volume: 0.06, delaySec: 0.06 });
        },
        { volume: 0.8, pitchJitter: 0.02 },
      );
      this.duckAmbient(0.5, 1100);
    } else {
      playSampleOrFallback(
        'cardSlam',
        () => playWarmTone({ freq: 145, endFreq: 48, duration: 0.15, volume: 0.18 }),
        { volume: 0.78, pitchJitter: 0.06 },
      );
    }

    if (effect && effect !== 'E0') {
      const cat = resolveAbilitySoundCategory(effect);
      if (cat) {
        window.setTimeout(() => {
          this.abilityTrigger(effect, enabled);
        }, 145);
      }
    }
  },

  abilityTrigger(effect: EffectCode, enabled: boolean) {
    if (!enabled) return;
    const cat = resolveAbilitySoundCategory(effect);
    if (!cat) return;
    playSampleOrFallback(
      cat,
      () => playWarmTone({ freq: 520, endFreq: 660, duration: 0.16, type: 'triangle', volume: 0.06 }),
      { volume: cat === 'abilityProvocar' ? 0.76 : 0.7, pitchJitter: 0.04 },
    );
  },

  effectTrigger(enabled: boolean) {
    if (!enabled) return;
    playSampleOrFallback(
      'abilityGrito',
      () => playWarmTone({ freq: 523.25, duration: 0.18, type: 'triangle', volume: 0.06 }),
      { volume: 0.68, pitchJitter: 0.04 },
    );
  },

  coachPower(enabled: boolean) {
    if (!enabled) return;
    // Clipboard knock + bench clap (NO repetitive whistle!)
    playSampleOrFallback(
      'coachOrder',
      () => playWarmTone({ freq: 220, endFreq: 95, duration: 0.09, volume: 0.09 }),
      { volume: 0.74, pitchJitter: 0.05 },
    );
  },

  attack(enabled: boolean, intensity = 1) {
    if (!enabled) return;
    playSampleOrFallback(
      'tackle',
      () => playWarmTone({ freq: 170, endFreq: 45, duration: 0.15, volume: 0.19 }),
      { volume: Math.min(0.95, 0.72 + intensity * 0.12), pitchJitter: 0.07 },
    );
  },

  gol(enabled: boolean) {
    if (!enabled) return;
    this.duckAmbient(0.35, 1900);
    playSampleOrFallback(
      'gol',
      () => {
        playRefereeWhistleFallback(0.28, 0.06);
        playWarmTone({ freq: 145, endFreq: 44, duration: 0.2, volume: 0.2 });
      },
      { volume: 0.88, pitchJitter: 0.02 },
    );
  },

  turnStartPlayer(enabled: boolean) {
    if (!enabled) return;
    // Warm double-drum + chime cue (NO piercing referee whistle every turn!)
    playSampleOrFallback(
      'turnStart',
      () => playWarmTone({ freq: 520, duration: 0.14, volume: 0.055 }),
      { volume: 0.62, pitchJitter: 0.03 },
    );
  },

  turnEnd(enabled: boolean) {
    if (!enabled) return;
    playSampleOrFallback(
      'turnEnd',
      () => playWarmTone({ freq: 280, endFreq: 140, duration: 0.07, volume: 0.07 }),
      { volume: 0.66, pitchJitter: 0.05 },
    );
  },

  mulliganSwap(enabled: boolean) {
    if (!enabled) return;
    playSampleOrFallback(
      'cardMulligan',
      () =>
        playFilteredNoise({
          duration: 0.1,
          volume: 0.07,
          filterType: 'bandpass',
          startFreq: 2000,
          endFreq: 1100,
        }),
      { volume: 0.7, pitchJitter: 0.04 },
    );
  },

  targetLock(enabled: boolean) {
    if (!enabled) return;
    playSampleOrFallback(
      'uiTap',
      () => playWarmTone({ freq: 380, endFreq: 480, duration: 0.04, volume: 0.045 }),
      { volume: 0.5, pitchJitter: 0.08 },
    );
  },

  unitDestroyed(enabled: boolean) {
    if (!enabled) return;
    playSampleOrFallback(
      'unitKo',
      () => playWarmTone({ freq: 130, endFreq: 42, duration: 0.2, volume: 0.16 }),
      { volume: 0.78, pitchJitter: 0.04 },
    );
  },

  victory(enabled: boolean) {
    if (!enabled) return;
    this.duckAmbient(0.25, 2400);
    playSampleOrFallback(
      'victory',
      () => {
        playRefereeWhistleFallback(0.14, 0);
        playRefereeWhistleFallback(0.4, 0.25);
      },
      { volume: 0.85, pitchJitter: 0 },
    );
  },

  defeat(enabled: boolean) {
    if (!enabled) return;
    this.duckAmbient(0.35, 1600);
    playSampleOrFallback(
      'defeat',
      () => playRefereeWhistleFallback(0.38, 0),
      { volume: 0.78, pitchJitter: 0 },
    );
  },

  crowdRoar(enabled: boolean) {
    if (!enabled) return;
    this.duckAmbient(0.45, 1400);
    playSampleOrFallback(
      'crowdCheer',
      () =>
        playFilteredNoise({
          duration: 0.85,
          volume: 0.1,
          filterType: 'bandpass',
          startFreq: 540,
          endFreq: 900,
        }),
      { volume: 0.84, pitchJitter: 0.03 },
    );
  },

  menuHover(enabled: boolean) {
    if (!enabled || !audioCtx || audioCtx.state !== 'running') return;
    playSampleOrFallback(
      'uiTap',
      () => playWarmTone({ freq: 320, endFreq: 220, duration: 0.025, volume: 0.02 }),
      { volume: 0.26, pitchJitter: 0.08 },
    );
  },

  menuConfirm(enabled: boolean) {
    if (!enabled) return;
    playSampleOrFallback(
      'uiTap',
      () => playWarmTone({ freq: 280, endFreq: 130, duration: 0.06, volume: 0.07 }),
      { volume: 0.65, pitchJitter: 0.05 },
    );
  },

  spellCast(enabled: boolean) {
    if (!enabled) return;
    playSampleOrFallback(
      'abilityGrito',
      () => {
        playWarmTone({ freq: 440, endFreq: 660, duration: 0.16, type: 'triangle', volume: 0.07 });
        playWarmTone({ freq: 660, endFreq: 880, duration: 0.2, type: 'sine', volume: 0.05, delaySec: 0.08 });
      },
      { volume: 0.78, pitchJitter: 0.03 },
    );
  },

  playCustomAudio(source: string | undefined, enabled: boolean) {
    if (!enabled || !source || typeof window === 'undefined') return;
    if (source.startsWith('data:audio')) {
      try {
        const audio = new Audio(source);
        audio.volume = 0.85;
        void audio.play().catch(() => {});
      } catch {
        // ignore unsupported browser audio
      }
      return;
    }
    const cached = decodedBuffers.get(source);
    if (cached) {
      playDecodedBuffer(cached, { volume: 0.85, pitchJitter: 0 });
      return;
    }
    void loadAudioBuffer(source).then((loaded) => {
      if (loaded) {
        playDecodedBuffer(loaded, { volume: 0.85, pitchJitter: 0 });
      }
    });
  },

  stopPreviewAudio() {
    if (activePreviewStop) {
      activePreviewStop();
      activePreviewStop = null;
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('wagner-preview-audio', { detail: { active: false } }));
    }
  },

  playPreviewAudio(source: string | undefined, onEnded?: () => void) {
    this.stopPreviewAudio();
    if (!source || typeof window === 'undefined') {
      onEnded?.();
      return;
    }
    window.dispatchEvent(new CustomEvent('wagner-preview-audio', { detail: { active: true } }));
    if (source.startsWith('data:audio')) {
      try {
        const audio = new Audio(source);
        audio.volume = 0.9;
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          if (activePreviewStop === stopFn) activePreviewStop = null;
          window.dispatchEvent(
            new CustomEvent('wagner-preview-audio', { detail: { active: false } }),
          );
          onEnded?.();
        };
        const stopFn = () => {
          audio.pause();
          audio.currentTime = 0;
          finish();
        };
        activePreviewStop = stopFn;
        audio.addEventListener('ended', finish, { once: true });
        audio.addEventListener('error', finish, { once: true });
        void audio.play().catch(finish);
      } catch {
        window.dispatchEvent(
          new CustomEvent('wagner-preview-audio', { detail: { active: false } }),
        );
        onEnded?.();
      }
      return;
    }

    let cancelled = false;
    let activeSrc: AudioBufferSourceNode | null = null;
    const finish = () => {
      if (cancelled) return;
      cancelled = true;
      if (activePreviewStop === stopFn) activePreviewStop = null;
      window.dispatchEvent(new CustomEvent('wagner-preview-audio', { detail: { active: false } }));
      onEnded?.();
    };
    const stopFn = () => {
      cancelled = true;
      if (activeSrc) {
        try {
          activeSrc.onended = null;
          activeSrc.stop();
        } catch {
          // ignore
        }
        activeSrc = null;
      }
      if (activePreviewStop === stopFn) activePreviewStop = null;
      window.dispatchEvent(new CustomEvent('wagner-preview-audio', { detail: { active: false } }));
      onEnded?.();
    };
    activePreviewStop = stopFn;

    const startBuffer = (buffer: AudioBuffer) => {
      if (cancelled) return;
      const ctx = getCtx(true);
      if (!ctx) {
        finish();
        return;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.value = 0.9;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.onended = finish;
      activeSrc = src;
      src.start();
    };

    const cached = decodedBuffers.get(source);
    if (cached) {
      startBuffer(cached);
      return;
    }
    void loadAudioBuffer(source, true).then((loaded) => {
      if (loaded) {
        startBuffer(loaded);
      } else {
        finish();
      }
    });
  },
};
