import type { AmbienceSettings } from '../types';

export interface Mix {
  fire: number;
  rain: number;
  tavern: number;
}

export type ChimeKind = 'toBreak' | 'toFocus';

type LoopName = 'fire' | 'rain' | 'tavern';

/**
 * All ambience and chimes are synthesized in the browser with the Web Audio API.
 * Nothing here is a recording, a sample library, or a clip from a film or audiobook.
 * Fire is filtered noise with random pops, rain is noise plus tiny droplet bursts,
 * and the tavern is several narrow noise bands tremolo'd at speech-like rates,
 * with the occasional sine "clink".
 */
export class AmbienceEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private layers: Partial<Record<LoopName, GainNode>> = {};
  private crackle: GainNode | null = null;
  private drops: { gain: GainNode; filter: BiquadFilterNode } | null = null;
  private loops: Record<LoopName, number | null> = { fire: null, rain: null, tavern: null };
  private pink: AudioBuffer | null = null;

  async warmup(): Promise<void> {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!this.ctx) {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(this.ctx.destination);
      this.build();
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
  }

  setMix(mix: Mix): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    (['fire', 'rain', 'tavern'] as const).forEach((name) => {
      const node = this.layers[name];
      if (!node) return;
      const level = clamp01(mix[name]);
      node.gain.setTargetAtTime(level, now, 0.08);
      if (level > 0.001) this.startLoop(name);
      else this.stopLoop(name);
    });
  }

  playChime(kind: ChimeKind): void {
    if (!this.ctx || !this.master) return;
    const notes = kind === 'toBreak' ? [392, 493.88, 587.33] : [523.25, 392];
    const start = this.ctx.currentTime + 0.02;
    notes.forEach((frequency, index) => {
      this.bell(frequency, start + index * 0.18, 0.16);
    });
  }

  private build(): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    this.pink = makePink(ctx, 2);

    const fire = ctx.createGain();
    fire.gain.value = 0;
    fire.connect(master);
    this.layers.fire = fire;

    const body = ctx.createBufferSource();
    body.buffer = this.pink;
    body.loop = true;
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'lowpass';
    bodyFilter.frequency.value = 520;
    const bodyGain = ctx.createGain();
    bodyGain.gain.value = 0.34;
    body.connect(bodyFilter);
    bodyFilter.connect(bodyGain);
    bodyGain.connect(fire);
    body.start();

    const hiss = ctx.createBufferSource();
    hiss.buffer = this.pink;
    hiss.loop = true;
    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = 'highpass';
    hissFilter.frequency.value = 1800;
    this.crackle = ctx.createGain();
    this.crackle.gain.value = 0.001;
    hiss.connect(hissFilter);
    hissFilter.connect(this.crackle);
    this.crackle.connect(fire);
    hiss.start();

    const rain = ctx.createGain();
    rain.gain.value = 0;
    rain.connect(master);
    this.layers.rain = rain;

    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.pink;
    rainSrc.loop = true;
    const rainHigh = ctx.createBiquadFilter();
    rainHigh.type = 'highpass';
    rainHigh.frequency.value = 700;
    const rainLow = ctx.createBiquadFilter();
    rainLow.type = 'lowpass';
    rainLow.frequency.value = 5000;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.28;
    rainSrc.connect(rainHigh);
    rainHigh.connect(rainLow);
    rainLow.connect(rainGain);
    rainGain.connect(rain);
    rainSrc.start();

    const dropSrc = ctx.createBufferSource();
    dropSrc.buffer = this.pink;
    dropSrc.loop = true;
    const dropFilter = ctx.createBiquadFilter();
    dropFilter.type = 'bandpass';
    dropFilter.frequency.value = 1600;
    dropFilter.Q.value = 1.4;
    const dropGain = ctx.createGain();
    dropGain.gain.value = 0.001;
    dropSrc.connect(dropFilter);
    dropFilter.connect(dropGain);
    dropGain.connect(rain);
    dropSrc.start();
    this.drops = { gain: dropGain, filter: dropFilter };

    const tavern = ctx.createGain();
    tavern.gain.value = 0;
    tavern.connect(master);
    this.layers.tavern = tavern;
    [220, 340, 480, 640, 860].forEach((frequency, index) => {
      this.murmur(frequency, 2.4 + index * 0.85, 0.045, tavern);
    });
  }

  private murmur(frequency: number, rate: number, depth: number, destination: GainNode): void {
    const ctx = this.ctx;
    if (!ctx || !this.pink) return;
    const source = ctx.createBufferSource();
    source.buffer = this.pink;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = 6;
    const gain = ctx.createGain();
    gain.gain.value = 0.16;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = rate;
    lfoGain.gain.value = depth;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start();
    lfo.start();
  }

  private startLoop(name: LoopName): void {
    if (this.loops[name] !== null) return;
    const tick = () => {
      if (this.loops[name] === null) return;
      if (name === 'fire') this.popCrackle();
      if (name === 'rain') this.popDrop();
      if (name === 'tavern') this.popRoom();
      const wait = name === 'fire' ? 70 + Math.random() * 160 : name === 'rain' ? 60 + Math.random() * 140 : 900 + Math.random() * 2200;
      this.loops[name] = window.setTimeout(tick, wait);
    };
    this.loops[name] = window.setTimeout(tick, 40);
  }

  private stopLoop(name: LoopName): void {
    if (this.loops[name] !== null) {
      window.clearTimeout(this.loops[name]);
      this.loops[name] = null;
    }
  }

  private popCrackle(): void {
    const ctx = this.ctx;
    const gain = this.crackle;
    if (!ctx || !gain) return;
    const now = ctx.currentTime;
    const peak = 0.2 + Math.random() * 0.7;
    const dur = 0.02 + Math.random() * 0.06;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  }

  private popDrop(): void {
    const ctx = this.ctx;
    if (!ctx || !this.drops) return;
    const now = ctx.currentTime;
    this.drops.filter.frequency.setValueAtTime(900 + Math.random() * 2800, now);
    const gain = this.drops.gain.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(0.001, now);
    gain.exponentialRampToValueAtTime(0.15 + Math.random() * 0.35, now + 0.008);
    gain.exponentialRampToValueAtTime(0.001, now + 0.05 + Math.random() * 0.04);
  }

  private popRoom(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    if (Math.random() < 0.65) {
      this.tone(1700 + Math.random() * 700, now, 0.09, 0.05);
      this.tone(2300 + Math.random() * 500, now + 0.01, 0.06, 0.03);
    } else {
      this.tone(120 + Math.random() * 40, now, 0.16, 0.08);
    }
  }

  private bell(frequency: number, when: number, gain: number): void {
    this.tone(frequency, when, 1.35, gain);
    this.tone(frequency * 2.01, when, 1.1, gain * 0.28);
    this.tone(frequency * 2.76, when, 0.8, gain * 0.08);
  }

  private tone(frequency: number, when: number, duration: number, level: number): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), when + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(when);
    osc.stop(when + duration + 0.02);
  }
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function makePink(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(seconds * ctx.sampleRate);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let index = 0; index < length; index += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.031;
    b2 = 0.95 * b2 + white * 0.05;
    data[index] = (b0 + b1 + b2) * 0.33;
  }
  return buffer;
}

const GLOBAL_KEY = '__burrowAmbience';

export function getAmbience(): AmbienceEngine {
  const host = window as unknown as Record<string, AmbienceEngine | undefined>;
  if (!host[GLOBAL_KEY]) host[GLOBAL_KEY] = new AmbienceEngine();
  return host[GLOBAL_KEY];
}

export function toGains(ambience: AmbienceSettings): Mix {
  return {
    fire: ambience.fire.on ? ambience.fire.volume : 0,
    rain: ambience.rain.on ? ambience.rain.volume : 0,
    tavern: ambience.tavern.on ? ambience.tavern.volume : 0,
  };
}

export function showNotification(title: string, body: string): void {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  const icon = `${import.meta.env.BASE_URL}icons/icon-192.png`;
  const options: NotificationOptions = { body, icon, silent: false };
  const fallback = () => {
    try {
      new Notification(title, options);
    } catch {
      // The note on the page still announces the sitting.
    }
  };
  const sw = navigator.serviceWorker;
  if (!sw?.getRegistration) {
    fallback();
    return;
  }
  void sw
    .getRegistration()
    .then((registration) => {
      if (!registration) {
        fallback();
        return;
      }
      return registration.showNotification(title, options).catch(fallback);
    })
    .catch(fallback);
}
