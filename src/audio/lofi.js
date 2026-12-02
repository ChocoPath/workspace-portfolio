// Optional lo-fi background loop (roadmap step 5). Off by default; App.jsx lazy-loads this module
// the first time the visitor turns sound on, so it costs nothing until then.
// Everything is synthesised with the Web Audio API: no audio files, no third-party music.

const BPM = 72;
const EIGHTH = 60 / BPM / 2;
const SWING = 0.18; // off-beat eighths land a little late
// Fmaj7, Em7, Dm7, Cmaj7 as MIDI notes, one chord per bar.
const CHORDS = [
  [53, 57, 60, 64],
  [52, 55, 59, 62],
  [50, 53, 57, 60],
  [48, 52, 55, 59],
];
const VOLUME = 0.6;

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

export function createLofi() {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  // Everything goes through a low-pass filter for the muffled, warm sound.
  const warm = ctx.createBiquadFilter();
  warm.type = 'lowpass';
  warm.frequency.value = 1400;
  warm.Q.value = 0.5;
  warm.connect(master);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  // Constant vinyl hiss.
  const hiss = ctx.createBufferSource();
  hiss.buffer = noise;
  hiss.loop = true;
  const hissFilter = ctx.createBiquadFilter();
  hissFilter.type = 'highpass';
  hissFilter.frequency.value = 3000;
  const hissGain = ctx.createGain();
  hissGain.gain.value = 0.012;
  hiss.connect(hissFilter).connect(hissGain).connect(master);
  hiss.start();

  const envelope = (time, peak, attack, release) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(peak, time + attack);
    g.gain.setTargetAtTime(0, time + attack, release);
    return g;
  };

  const pad = (time, notes, length) => {
    for (const note of notes) {
      for (const detune of [-7, 7]) {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = hz(note);
        osc.detune.value = detune;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, time);
        g.gain.linearRampToValueAtTime(0.03, time + 0.4);
        g.gain.setTargetAtTime(0, time + length - 0.3, 0.3);
        osc.connect(g).connect(warm);
        osc.start(time);
        osc.stop(time + length + 1.5);
      }
    }
  };

  const bass = (time, note) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = hz(note - 12);
    const g = envelope(time, 0.14, 0.02, 0.35);
    osc.connect(g).connect(warm);
    osc.start(time);
    osc.stop(time + 1.6);
  };

  const kick = (time) => {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(110, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.12);
    const g = envelope(time, 0.35, 0.005, 0.08);
    osc.connect(g).connect(warm);
    osc.start(time);
    osc.stop(time + 0.5);
  };

  const noiseHit = (time, { type, freq, peak, release, length }) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = envelope(time, peak, 0.002, release);
    src.connect(f).connect(g).connect(master);
    src.start(time, Math.random() * 1.5, length);
  };

  let step = 0;
  let nextTime = 0;
  let timer = null;
  let playing = false;

  // Schedules notes slightly ahead of time (classic Web Audio look-ahead scheduler).
  const schedule = () => {
    while (nextTime < ctx.currentTime + 0.2) {
      const bar = Math.floor(step / 8) % CHORDS.length;
      const e = step % 8;
      const t = nextTime + (e % 2 ? EIGHTH * SWING : 0);
      const chord = CHORDS[bar];
      if (e === 0) {
        pad(t, chord, EIGHTH * 8);
        bass(t, chord[0]);
      }
      if (e === 5) bass(t, chord[2]);
      if (e === 0 || e === 5) kick(t);
      if (e === 2 || e === 6) noiseHit(t, { type: 'bandpass', freq: 1800, peak: 0.07, release: 0.06, length: 0.25 });
      noiseHit(t, { type: 'highpass', freq: 7000, peak: e % 2 ? 0.018 : 0.03, release: 0.015, length: 0.08 });
      if (Math.random() < 0.15) {
        noiseHit(t + Math.random() * EIGHTH, { type: 'highpass', freq: 2000, peak: 0.05, release: 0.002, length: 0.01 });
      }
      step++;
      nextTime += EIGHTH;
    }
  };

  return {
    async start() {
      playing = true;
      await ctx.resume();
      if (!playing) return;
      if (!timer) {
        nextTime = ctx.currentTime + 0.1;
        schedule();
        timer = setInterval(schedule, 50);
      }
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(VOLUME, ctx.currentTime, 0.4);
    },
    stop() {
      playing = false;
      clearInterval(timer);
      timer = null;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      // Suspend once faded out, unless sound was turned back on in the meantime.
      setTimeout(() => !playing && ctx.suspend(), 800);
    },
  };
}
