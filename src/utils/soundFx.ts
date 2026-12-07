let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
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

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.08,
  endFreq?: number,
  delaySec = 0,
) {
  const ctx = getCtx();
  if (!ctx) return;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(35, endFreq), start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function playNoiseBurst(duration: number, volume = 0.04, filterFreq = 1200, delaySec = 0) {
  const ctx = getCtx();
  if (!ctx) return;

  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 1.2;

  const gain = ctx.createGain();
  const start = ctx.currentTime + delaySec;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(start);
}

export const soundFx = {
  cardDraw(enabled: boolean) {
    if (!enabled) return;
    playNoiseBurst(0.09, 0.045, 1800, 0);
    playTone(420, 0.07, 'sine', 0.04, 620, 0.02);
  },

  summon(enabled: boolean, isHighRarity = false) {
    if (!enabled) return;
    // Heavy board slam
    playTone(130, 0.16, 'triangle', 0.15, 52, 0);
    playNoiseBurst(0.11, 0.06, 450, 0);
    // Ascending heroic note
    playTone(261.63, 0.14, 'triangle', 0.07, 392, 0.05);
    if (isHighRarity) {
      playTone(523.25, 0.22, 'sine', 0.08, 659.25, 0.1);
      playTone(783.99, 0.26, 'triangle', 0.07, undefined, 0.16);
    }
  },

  effectTrigger(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.1, 'sine', 0.07, undefined, 0);
    playTone(659.25, 0.1, 'sine', 0.07, undefined, 0.07);
    playTone(783.99, 0.15, 'triangle', 0.08, undefined, 0.14);
    playTone(1046.5, 0.22, 'sine', 0.07, undefined, 0.21);
  },

  coachPower(enabled: boolean) {
    if (!enabled) return;
    // Referee whistle / tactical command chord
    playTone(293.66, 0.15, 'sawtooth', 0.05, 440, 0);
    playTone(440, 0.22, 'triangle', 0.09, 587.33, 0.06);
  },

  attack(enabled: boolean) {
    if (!enabled) return;
    // Swoosh + clash
    playNoiseBurst(0.1, 0.06, 1100, 0);
    playTone(190, 0.12, 'sawtooth', 0.11, 68, 0.04);
    playTone(110, 0.16, 'square', 0.07, 45, 0.08);
  },

  gol(enabled: boolean) {
    if (!enabled) return;
    // Stadium impact + celebratory horn chord
    playTone(140, 0.16, 'triangle', 0.14, 60, 0);
    playNoiseBurst(0.28, 0.07, 900, 0.04);
    playTone(392.0, 0.22, 'triangle', 0.09, undefined, 0.05);
    playTone(493.88, 0.22, 'triangle', 0.08, undefined, 0.12);
    playTone(587.33, 0.34, 'triangle', 0.1, undefined, 0.19);
  },

  turnStartPlayer(enabled: boolean) {
    if (!enabled) return;
    playTone(392.0, 0.14, 'triangle', 0.08, undefined, 0);
    playTone(587.33, 0.24, 'triangle', 0.09, undefined, 0.11);
  },

  turnEnd(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.1, 'sine', 0.06, 392, 0);
  },

  mulliganSwap(enabled: boolean) {
    if (!enabled) return;
    playNoiseBurst(0.11, 0.05, 1600, 0);
    playTone(330, 0.09, 'sine', 0.05, 494, 0.03);
  },

  targetLock(enabled: boolean) {
    if (!enabled) return;
    playTone(587.33, 0.06, 'triangle', 0.05, 740, 0);
  },

  unitDestroyed(enabled: boolean) {
    if (!enabled) return;
    playNoiseBurst(0.18, 0.075, 520, 0);
    playTone(165, 0.19, 'sawtooth', 0.07, 55, 0.02);
  },

  victory(enabled: boolean) {
    if (!enabled) return;
    playTone(392.0, 0.16, 'triangle', 0.1, undefined, 0);
    playTone(493.88, 0.16, 'triangle', 0.1, undefined, 0.12);
    playTone(587.33, 0.18, 'triangle', 0.1, undefined, 0.24);
    playTone(783.99, 0.4, 'triangle', 0.12, undefined, 0.36);
  },

  defeat(enabled: boolean) {
    if (!enabled) return;
    playTone(329.63, 0.18, 'triangle', 0.08, 293.66, 0);
    playTone(261.63, 0.28, 'triangle', 0.08, 196, 0.16);
  },

  crowdRoar(enabled: boolean) {
    if (!enabled) return;
    // Smoke canister ignition hiss + stadium drum beat + crowd chant chord
    playNoiseBurst(0.65, 0.08, 950, 0);
    playNoiseBurst(0.55, 0.055, 2200, 0.05);
    playTone(95, 0.14, 'triangle', 0.14, 48, 0);
    playTone(95, 0.14, 'triangle', 0.12, 48, 0.18);
    playTone(196, 0.35, 'sawtooth', 0.045, 220, 0.06);
    playTone(293.66, 0.4, 'triangle', 0.065, 329.63, 0.1);
  },

  menuHover(enabled: boolean) {
    if (!enabled || !audioCtx || audioCtx.state !== 'running') return;
    playTone(680, 0.045, 'triangle', 0.028, 860, 0);
  },

  menuConfirm(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.07, 'triangle', 0.055, 783.99, 0);
    playTone(783.99, 0.09, 'sine', 0.04, undefined, 0.045);
  },
};
