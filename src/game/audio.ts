// One Web Audio mixer: sources -> sfx bus -> master -> limiter -> speakers.
type SoundName = "jump" | "land" | "break";
const FILES: Record<SoundName, string> = {
  jump: "/audio/jump.ogg",
  land: "/audio/land.ogg",
  break: "/audio/break.ogg",
};

class Mixer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfx: GainNode | null = null;
  private wind: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private buffers = new Map<SoundName, AudioBuffer>();
  private muted = false;

  /** Call from a user gesture: browsers block audio before one. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const ctx = new AudioContext();
    this.ctx = ctx;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.ratio.value = 12;
    limiter.connect(ctx.destination);
    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : 0.8;
    master.connect(limiter);
    this.master = master;
    const sfx = ctx.createGain();
    sfx.gain.value = 0.9;
    sfx.connect(master);
    this.sfx = sfx;

    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    this.noise = noise;

    // Wind that grows with speed.
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 520;
    filter.Q.value = 0.6;
    const wind = ctx.createGain();
    wind.gain.value = 0;
    src.connect(filter).connect(wind).connect(master);
    src.start();
    this.wind = wind;

    for (const name of Object.keys(FILES) as SoundName[]) {
      void fetch(FILES[name])
        .then((r) => r.arrayBuffer())
        .then((b) => ctx.decodeAudioData(b))
        .then((buffer) => this.buffers.set(name, buffer))
        .catch(() => undefined);
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.8, this.ctx.currentTime, 0.03);
    }
  }

  setWind(level: number) {
    if (this.ctx && this.wind) this.wind.gain.setTargetAtTime(level * 0.16, this.ctx.currentTime, 0.2);
  }

  play(name: SoundName, volume = 1, rate = 1) {
    const buffer = this.buffers.get(name);
    if (!this.ctx || !this.sfx || !buffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain).connect(this.sfx);
    src.start();
  }

  /** Short filtered noise sweep: slide and lane change have no recording. */
  whoosh(from: number, to: number, duration: number, volume: number) {
    if (!this.ctx || !this.sfx || !this.noise) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(from, now);
    filter.frequency.exponentialRampToValueAtTime(to, now + duration);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + duration * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter).connect(gain).connect(this.sfx);
    src.start(now);
    src.stop(now + duration + 0.05);
  }
}

export const mixer = new Mixer();
