export type MusicTrackId = 'parque' | 'ria' | 'arbolito';

export interface MusicTrack {
  id: MusicTrackId;
  label: string;
  bpm: number;
  chords: number[][];
  melody: (number | null)[];
  wave: OscillatorType;
}

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'parque',
    label: 'Brisa del Parque',
    bpm: 92,
    wave: 'triangle',
    // Gmaj7 - Em7 - Cmaj7 - D6
    chords: [
      [196.0, 246.94, 293.66, 369.99],
      [164.81, 196.0, 246.94, 293.66],
      [130.81, 196.0, 246.94, 329.63],
      [146.83, 220.0, 246.94, 293.66],
    ],
    melody: [587.33, null, 493.88, 587.33, 659.25, null, 493.88, 392.0, 523.25, null, 493.88, 392.0, 440.0, null, 587.33, null],
  },
  {
    id: 'ria',
    label: 'Tarde en la Ría',
    bpm: 76,
    wave: 'sine',
    // Dm7 - G7 - Cmaj7 - A7sus4
    chords: [
      [146.83, 174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66, 349.23],
      [130.81, 164.81, 196.0, 246.94],
      [110.0, 164.81, 196.0, 220.0],
    ],
    melody: [523.25, null, 440.0, null, 392.0, 440.0, 493.88, null, 392.0, null, 329.63, null, 440.0, null, 392.0, null],
  },
  {
    id: 'arbolito',
    label: 'Noche en el Arbolito',
    bpm: 108,
    wave: 'sine',
    // C - Am - F - G (twinkly music-box)
    chords: [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
    melody: [523.25, 659.25, 783.99, null, 659.25, 523.25, 659.25, null, 587.33, 698.46, 880.0, null, 783.99, 659.25, 587.33, null],
  },
];

class AmbientMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private playing = false;
  private trackId: MusicTrackId = 'parque';
  private volume = 0.35;
  private windEnabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playNote(freq: number, duration: number, type: OscillatorType, vol: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  private startWind(): void {
    if (!this.ctx || !this.masterGain || this.windSource || !this.windEnabled) return;
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.2;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 380;
    filter.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.045;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();

    this.windSource = noise;
    this.windGain = gain;
  }

  private stopWind(): void {
    if (this.windSource) {
      try {
        this.windSource.stop();
      } catch {
        // ignore
      }
      this.windSource.disconnect();
      this.windSource = null;
      this.windGain = null;
    }
  }

  private scheduleTick = (): void => {
    if (!this.playing) return;
    const track = MUSIC_TRACKS.find((t) => t.id === this.trackId) ?? MUSIC_TRACKS[0];
    const stepMs = (60 / track.bpm) * 500; // eighth notes
    const chordIdx = Math.floor(this.step / 4) % track.chords.length;

    if (this.step % 4 === 0) {
      const chord = track.chords[chordIdx];
      chord.forEach((f, idx) => {
        window.setTimeout(() => {
          if (this.playing) this.playNote(f, (stepMs * 4.2) / 1000, track.wave, 0.08);
        }, idx * 55);
      });
    }

    const note = track.melody[this.step % track.melody.length];
    if (note !== null) {
      this.playNote(note, (stepMs * 1.8) / 1000, 'sine', 0.09);
    }

    this.step += 1;
    this.timer = window.setTimeout(this.scheduleTick, stepMs);
  };

  start(trackId?: MusicTrackId): void {
    if (trackId) this.trackId = trackId;
    if (!this.ensureContext()) return;
    if (this.playing) {
      this.restartLoop();
      return;
    }
    this.playing = true;
    this.startWind();
    this.scheduleTick();
  }

  private restartLoop(): void {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    this.step = 0;
    this.scheduleTick();
  }

  stop(): void {
    this.playing = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    this.stopWind();
  }

  setTrack(trackId: MusicTrackId): void {
    this.trackId = trackId;
    if (this.playing) this.restartLoop();
  }

  setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain) {
      this.masterGain.gain.value = this.volume;
    }
  }

  setWindEnabled(enabled: boolean): void {
    this.windEnabled = enabled;
    if (!enabled) {
      this.stopWind();
    } else if (this.playing) {
      this.startWind();
    }
  }

  isPlaying(): boolean {
    return this.playing;
  }
}

export const musicEngine = new AmbientMusicEngine();
