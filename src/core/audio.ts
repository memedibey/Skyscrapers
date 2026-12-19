import {
  type MaterialPaletteId,
  type SoundProfileId,
  STUDIO_THEMES,
  type StudioThemeId,
  type WeightTier,
} from './themes';

const TONE_SCALE: Record<WeightTier, { pitch: number; decay: number; windShift: number }> = {
  light: { pitch: 1.18, decay: 0.9, windShift: 1.24 },
  medium: { pitch: 1.0, decay: 1.0, windShift: 1.0 },
  dark: { pitch: 0.84, decay: 1.16, windShift: 0.78 },
};

const HARMONIC_PLACE_RATIOS = [1.0, 1.059, 1.122, 1.189, 1.26];

export const SOUND_PROFILE_LABELS: Record<SoundProfileId, string> = {
  wood: 'Ahşap',
  marble: 'Mermer',
  wind: 'Rüzgar',
  crystal: 'Kristal',
  bamboo: 'Bambu',
  brass: 'Pirinç',
};

export const SOUND_PROFILE_ORDER: SoundProfileId[] = [
  'wood',
  'marble',
  'wind',
  'crystal',
  'bamboo',
  'brass',
];

export interface PlayPlaceOptions {
  profile: SoundProfileId;
  theme: StudioThemeId;
  palette: MaterialPaletteId;
  weight: WeightTier;
  pan?: number; // [-0.8, +0.8]
}

class AtelierAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private busMap = new Map<SoundProfileId, GainNode>();
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private windBuffer: AudioBuffer | null = null;
  private muted = false;
  private volume = 0.85;
  private lastPlaceMs = 0;
  private harmonicStep = 0;
  private lifecycleBound = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
        this.buildMasterChain(this.ctx);
        this.bindLifecycle();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private buildMasterChain(ctx: AudioContext): void {
    // 6 Profil Bus -> Warm Lowpass (7200Hz, Q 0.55) -> WaveShaper tanh(1.16) -> Compressor (-11dB, 5:1) -> Master Gain (0.85)
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 7200;
    lp.Q.value = 0.55;

    const saturator = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    const norm = Math.tanh(1.16);
    for (let i = 0; i < 1024; i++) {
      const x = (i / 1023) * 2 - 1;
      curve[i] = Math.tanh(x * 1.16) / norm;
    }
    saturator.curve = curve;
    saturator.oversample = '2x';

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -11;
    compressor.knee.value = 15;
    compressor.ratio.value = 5;
    compressor.attack.value = 0.0025;
    compressor.release.value = 0.16;

    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : this.volume;

    lp.connect(saturator);
    saturator.connect(compressor);
    compressor.connect(master);
    master.connect(ctx.destination);
    this.masterGain = master;

    for (const p of SOUND_PROFILE_ORDER) {
      const bus = ctx.createGain();
      bus.gain.value = 1.0;
      bus.connect(lp);
      this.busMap.set(p, bus);
    }

    this.noiseBuffer = this.createShortNoise(ctx);
    this.windBuffer = this.createPinkWindBuffer(ctx);
    this.buildReverb(ctx, lp);
  }

  private createShortNoise(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.24);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.026));
    }
    return buf;
  }

  private createPinkWindBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 2.65);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    let peak = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const sample = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      data[i] = sample;
      const abs = Math.abs(sample);
      if (abs > peak) peak = abs;
    }
    const scale = peak > 0 ? 0.92 / peak : 1;
    for (let i = 0; i < length; i++) data[i] *= scale;
    return buf;
  }

  private buildReverb(ctx: AudioContext, destination: AudioNode): void {
    const duration = 0.86;
    const len = Math.floor(ctx.sampleRate * duration);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    const left = ir.getChannelData(0);
    const right = ir.getChannelData(1);

    const earlyL: [number, number][] = [
      [0.011, 0.56],
      [0.023, -0.43],
      [0.036, 0.35],
      [0.055, 0.27],
      [0.081, -0.2],
      [0.114, 0.14],
      [0.156, 0.09],
    ];
    const earlyR: [number, number][] = [
      [0.014, -0.52],
      [0.027, 0.42],
      [0.041, -0.34],
      [0.061, 0.26],
      [0.089, 0.19],
      [0.123, -0.14],
      [0.168, 0.09],
    ];

    for (const [sec, amp] of earlyL) {
      const idx = Math.floor(sec * ctx.sampleRate);
      if (idx < len) left[idx] += amp;
    }
    for (const [sec, amp] of earlyR) {
      const idx = Math.floor(sec * ctx.sampleRate);
      if (idx < len) right[idx] += amp;
    }

    let lpL = 0;
    let lpR = 0;
    const startIdx = Math.floor(0.015 * ctx.sampleRate);
    for (let i = startIdx; i < len; i++) {
      const t = (i - startIdx) / ctx.sampleRate;
      const env = Math.exp(-t / 0.185) * 0.25;
      lpL = lpL * 0.74 + (Math.random() * 2 - 1) * 0.26;
      lpR = lpR * 0.74 + (Math.random() * 2 - 1) * 0.26;
      left[i] += lpL * env;
      right[i] += lpR * env;
    }

    const convolver = ctx.createConvolver();
    convolver.buffer = ir;

    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 1650;
    damp.Q.value = 0.65;

    const wet = ctx.createGain();
    wet.gain.value = 0.76;

    convolver.connect(damp);
    damp.connect(wet);
    wet.connect(destination);

    this.reverbNode = convolver;
    this.reverbSend = convolver as unknown as GainNode;
  }

  private bindLifecycle(): void {
    if (this.lifecycleBound || typeof window === 'undefined') return;
    this.lifecycleBound = true;
    const resume = () => {
      if (this.ctx && this.ctx.state === 'suspended' && !document.hidden) {
        this.ctx.resume().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        this.ctx.suspend().catch(() => {});
      } else {
        resume();
      }
    });
    window.addEventListener('pageshow', resume);
    window.addEventListener('focus', resume);
    window.addEventListener('pointerdown', resume, { passive: true });
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.015);
    }
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.015);
    }
  }

  private connectPanner(ctx: AudioContext, profile: SoundProfileId, pan = 0): AudioNode {
    const bus = this.busMap.get(profile) ?? this.masterGain!;
    if (typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-0.8, Math.min(0.8, pan));
      p.connect(bus);
      return p;
    }
    return bus;
  }

  private nextHarmonicRatio(): number {
    const now = performance.now();
    if (now - this.lastPlaceMs <= 2600) {
      this.harmonicStep = (this.harmonicStep + 1) % HARMONIC_PLACE_RATIOS.length;
    } else {
      this.harmonicStep = 0;
    }
    this.lastPlaceMs = now;
    return HARMONIC_PLACE_RATIOS[this.harmonicStep];
  }

  private playWoodStrike(
    ctx: AudioContext,
    out: AudioNode,
    time: number,
    freq: number,
    decay: number,
    gainPeak: number,
    knockFreq: number,
    knockGain: number
  ): void {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.12, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + decay * 0.55);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainPeak, time + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, time + decay);

    osc.connect(g);
    g.connect(out);
    osc.start(time);
    osc.stop(time + decay + 0.02);

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = knockFreq;
      bp.Q.value = 2.2;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(knockGain, time);
      ng.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(decay * 0.65, 0.065));
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(out);
      noise.start(time);
      noise.stop(time + 0.08);
    }
  }

  private playMaterialNuance(
    ctx: AudioContext,
    out: AudioNode,
    time: number,
    palette: MaterialPaletteId,
    pitchMul: number
  ): void {
    if (palette === 'natural' || palette === 'classic') return;
    if (palette === 'marshmallow') {
      [528, 660].forEach((f, idx) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * pitchMul, time + idx * 0.014);
        o.frequency.exponentialRampToValueAtTime(f * pitchMul * 1.045, time + 0.09);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, time + idx * 0.014);
        g.gain.linearRampToValueAtTime(0.032, time + idx * 0.014 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);
        o.connect(g);
        g.connect(out);
        o.start(time + idx * 0.014);
        o.stop(time + 0.16);
      });
      return;
    }

    const specs: Record<string, { f: number; type: OscillatorType; d: number; g: number }> = {
      iznik: { f: 1480, type: 'sine', d: 0.14, g: 0.025 },
      magma: { f: 660, type: 'triangle', d: 0.11, g: 0.032 },
      sunset: { f: 740, type: 'sine', d: 0.12, g: 0.024 },
      stained: { f: 1640, type: 'sine', d: 0.16, g: 0.022 },
      marble: { f: 1180, type: 'sine', d: 0.11, g: 0.022 },
      metallic: { f: 1320, type: 'triangle', d: 0.14, g: 0.024 },
      pastel: { f: 620, type: 'sine', d: 0.11, g: 0.02 },
    };
    const s = specs[palette];
    if (!s) return;
    const o = ctx.createOscillator();
    o.type = s.type;
    o.frequency.setValueAtTime(s.f * pitchMul, time);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(s.g, time + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, time + s.d);
    o.connect(g);
    g.connect(out);
    o.start(time);
    o.stop(time + s.d + 0.02);
  }

  playPlace(opts: PlayPlaceOptions): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const themeAcoustic = (STUDIO_THEMES[opts.theme] ?? STUDIO_THEMES.walnut).acoustic;
    const wt = TONE_SCALE[opts.weight];
    const ratio = this.nextHarmonicRatio();
    const jitter = 0.97 + Math.random() * 0.06;
    const pitch = themeAcoustic.pitch * wt.pitch * ratio * jitter;
    const decayScale = themeAcoustic.decay * wt.decay;

    const out = this.connectPanner(ctx, opts.profile, opts.pan ?? 0);

    if (opts.profile === 'wood') {
      this.playWoodStrike(
        ctx,
        out,
        now,
        182 * pitch,
        0.096 * decayScale,
        0.22,
        1320 * pitch,
        0.24 * themeAcoustic.knock
      );
      this.playWoodStrike(
        ctx,
        out,
        now + 0.034,
        410 * pitch,
        0.04 * decayScale,
        0.075,
        2400 * pitch,
        0.08 * themeAcoustic.knock
      );
    } else if (opts.profile === 'marble') {
      const send = (gainAmt: number, t: number, stoneFreq: number, clickFreq: number) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(stoneFreq * pitch, t);
        o.frequency.exponentialRampToValueAtTime(165 * pitch, t + 0.09 * decayScale);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.2, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11 * decayScale);
        o.connect(g);
        g.connect(out);
        if (this.reverbNode) {
          const rs = ctx.createGain();
          rs.gain.value = gainAmt;
          g.connect(rs);
          rs.connect(this.reverbNode);
        }
        o.start(t);
        o.stop(t + 0.13 * decayScale);

        if (this.noiseBuffer) {
          const n = ctx.createBufferSource();
          n.buffer = this.noiseBuffer;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = clickFreq * pitch;
          bp.Q.value = 3.2;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.16, t);
          ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
          n.connect(bp);
          bp.connect(ng);
          ng.connect(out);
          n.start(t);
          n.stop(t + 0.055);
        }
      };
      send(0.72, now, 720, 1620);
      send(0.26, now + 0.072, 900, 1950);
    } else if (opts.profile === 'wind') {
      if (this.windBuffer) {
        const ws = ctx.createBufferSource();
        ws.buffer = this.windBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 2.8;
        bp.frequency.setValueAtTime(3400 * wt.windShift, now);
        bp.frequency.exponentialRampToValueAtTime(2100 * wt.windShift, now + 0.16);
        bp.frequency.exponentialRampToValueAtTime(190 * wt.windShift, now + 0.56);
        const wg = ctx.createGain();
        wg.gain.setValueAtTime(0.0001, now);
        wg.gain.linearRampToValueAtTime(0.46, now + 0.045);
        wg.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);
        ws.connect(bp);
        bp.connect(wg);
        wg.connect(out);
        ws.start(now, Math.random() * 1.4, 0.6);
      }
      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(142 * pitch, now);
      sub.frequency.exponentialRampToValueAtTime(72 * pitch, now + 0.34);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(0.26, now + 0.02);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      sub.connect(sg);
      sg.connect(out);
      sub.start(now);
      sub.stop(now + 0.36);
    } else if (opts.profile === 'crystal') {
      const bell = (freq: number, t: number, d: number, amp: number, spark: number) => {
        const o1 = ctx.createOscillator();
        o1.type = 'sine';
        o1.frequency.setValueAtTime(freq * pitch, t);
        const o2 = ctx.createOscillator();
        o2.type = 'sine';
        o2.frequency.setValueAtTime(freq * pitch * 2.756, t);
        const g1 = ctx.createGain();
        g1.gain.setValueAtTime(0.0001, t);
        g1.gain.linearRampToValueAtTime(amp, t + 0.003);
        g1.gain.exponentialRampToValueAtTime(0.0001, t + d * decayScale);
        const g2 = ctx.createGain();
        g2.gain.setValueAtTime(0.0001, t);
        g2.gain.linearRampToValueAtTime(spark, t + 0.002);
        g2.gain.exponentialRampToValueAtTime(0.0001, t + d * 0.6 * decayScale);
        o1.connect(g1);
        o2.connect(g2);
        g1.connect(out);
        g2.connect(out);
        if (this.reverbNode) g1.connect(this.reverbNode);
        o1.start(t);
        o2.start(t);
        o1.stop(t + d * decayScale + 0.04);
        o2.stop(t + d * 0.7 * decayScale + 0.04);
      };
      bell(659.25, now, 0.3, 0.16, 0.08);
      bell(1318.5, now + 0.032, 0.18, 0.06, 0.03);
    } else if (opts.profile === 'bamboo') {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(329.63 * pitch * 1.08, now);
      o.frequency.exponentialRampToValueAtTime(329.63 * pitch, now + 0.05);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.21, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24 * decayScale);
      o.connect(g);
      g.connect(out);
      o.start(now);
      o.stop(now + 0.26 * decayScale);
      if (this.noiseBuffer) {
        const n = ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1100 * pitch;
        bp.Q.value = 4.0;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.11, now);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        n.connect(bp);
        bp.connect(ng);
        ng.connect(out);
        n.start(now);
        n.stop(now + 0.06);
      }
    } else {
      // brass
      this.playWoodStrike(ctx, out, now, 380 * pitch, 0.14 * decayScale, 0.19, 2700 * pitch, 0.12);
      this.playWoodStrike(ctx, out, now + 0.028, 760 * pitch, 0.07 * decayScale, 0.085, 3400 * pitch, 0.07);
    }

    this.playMaterialNuance(ctx, out, now, opts.palette, pitch);
    void this.reverbSend;
  }

  playTap(profile: SoundProfileId, secondary = false): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.connectPanner(ctx, profile, 0);
    const freqMap: Record<SoundProfileId, number> = {
      wood: secondary ? 420 : 520,
      marble: secondary ? 860 : 980,
      wind: secondary ? 680 : 820,
      crystal: secondary ? 1046.5 : 1174.66,
      bamboo: secondary ? 523.25 : 587.33,
      brass: secondary ? 620 : 720,
    };
    const freq = freqMap[profile];
    const o = ctx.createOscillator();
    o.type = profile === 'wood' || profile === 'brass' ? 'triangle' : 'sine';
    o.frequency.setValueAtTime(freq, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
    o.connect(g);
    g.connect(out);
    o.start(now);
    o.stop(now + 0.05);
    if (secondary) {
      const o2 = ctx.createOscillator();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(freq * 1.33, now + 0.052);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.0001, now + 0.052);
      g2.gain.linearRampToValueAtTime(0.06, now + 0.056);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.098);
      o2.connect(g2);
      g2.connect(out);
      o2.start(now + 0.052);
      o2.stop(now + 0.11);
    }
  }

  playInvalid(profile: SoundProfileId): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.connectPanner(ctx, profile, 0);
    [220, 185].forEach((f, idx) => {
      const t = now + idx * 0.075;
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      o.connect(g);
      g.connect(out);
      o.start(t);
      o.stop(t + 0.1);
    });
  }

  playVictory(profile: SoundProfileId): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.connectPanner(ctx, profile, 0);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const t = now + i * 0.095;
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      o.connect(g);
      g.connect(out);
      if (this.reverbNode) g.connect(this.reverbNode);
      o.start(t);
      o.stop(t + 0.46);
    });
  }
}

export const audioEngine = new AtelierAudioEngine();
