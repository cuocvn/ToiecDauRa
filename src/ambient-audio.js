/**
 * Cozy Winter Procedural Ambient Audio (Web Audio API)
 * - Default OFF; only starts when explicitly enabled by the user.
 * - Modes: "off" | "fireplace" | "winter-wind" | "musicbox"
 * - 100% royalty-free procedural synthesis, zero external audio dependencies.
 */

export function createAmbientAudio() {
  let ctx = null;
  let masterGain = null;
  let currentMode = "off";
  let stopFns = [];

  function ensureContext() {
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function stopCurrent() {
    for (const fn of stopFns) {
      try { fn(); } catch {}
    }
    stopFns = [];
    if (masterGain && ctx) {
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
    }
  }

  function createNoiseBuffer(audio, durationSec = 4) {
    const length = Math.floor(audio.sampleRate * durationSec);
    const buf = audio.createBuffer(1, length, audio.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 0.45;
    }
    return buf;
  }

  function startFireplace(audio) {
    const noise = audio.createBufferSource();
    noise.buffer = createNoiseBuffer(audio, 4);
    noise.loop = true;

    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;

    const bedGain = audio.createGain();
    bedGain.gain.value = 0.42;

    noise.connect(filter);
    filter.connect(bedGain);
    bedGain.connect(masterGain);
    noise.start();

    // Gentle hearth crackle pops
    const crackleInterval = setInterval(() => {
      if (document.hidden || currentMode !== "fireplace") return;
      if (Math.random() > 0.45) return;
      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const g = audio.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(600 + Math.random() * 1400, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.028);
      g.gain.setValueAtTime(0.03 + Math.random() * 0.04, now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.032);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.035);
    }, 320);

    stopFns.push(() => {
      clearInterval(crackleInterval);
      try { noise.stop(); } catch {}
      noise.disconnect();
    });
  }

  function startWinterWind(audio) {
    const noise = audio.createBufferSource();
    noise.buffer = createNoiseBuffer(audio, 5);
    noise.loop = true;

    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 460;
    filter.Q.value = 2.6;

    const lfo = audio.createOscillator();
    const lfoGain = audio.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const g = audio.createGain();
    g.gain.value = 0.24;

    noise.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    noise.start();
    lfo.start();

    stopFns.push(() => {
      try { noise.stop(); lfo.stop(); } catch {}
      noise.disconnect();
      lfo.disconnect();
    });
  }

  function startMusicBox(audio) {
    // Cozy warm winter pentatonic lullaby (C major / A minor soft celesta)
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 783.99, 523.25, 440.0, 523.25, 659.25];
    let step = 0;

    const playNote = () => {
      if (document.hidden || currentMode !== "musicbox") return;
      const freq = notes[step % notes.length];
      step++;
      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const harmonic = audio.createOscillator();
      const g = audio.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      harmonic.type = "triangle";
      harmonic.frequency.setValueAtTime(freq * 2, now);

      const hGain = audio.createGain();
      hGain.gain.value = 0.14;

      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 1.65);

      osc.connect(g);
      harmonic.connect(hGain);
      hGain.connect(g);
      g.connect(masterGain);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 1.7);
      harmonic.stop(now + 1.7);
    };

    playNote();
    const timer = setInterval(playNote, 1350);
    stopFns.push(() => clearInterval(timer));
  }

  function setMode(mode) {
    const safe = ["off", "fireplace", "winter-wind", "musicbox"].includes(mode) ? mode : "off";
    if (safe === currentMode) return currentMode;
    stopCurrent();
    currentMode = safe;
    if (safe === "off") return currentMode;

    const audio = ensureContext();
    if (!audio) return "off";

    masterGain.gain.cancelScheduledValues(audio.currentTime);
    masterGain.gain.setTargetAtTime(0.28, audio.currentTime, 0.35);

    if (safe === "fireplace") startFireplace(audio);
    else if (safe === "winter-wind") startWinterWind(audio);
    else if (safe === "musicbox") startMusicBox(audio);

    return currentMode;
  }

  return {
    setMode,
    getMode: () => currentMode,
    destroy: stopCurrent
  };
}
