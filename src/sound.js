/**
 * Shared lightweight sound feedback respecting the global sound toggle (M2.4 & M3.5).
 * - Correct: soft bell chime
 * - Level-up / Lock at 10: ascending bell chord
 * - Wrong: crisp click/tap ("tiếng tách")
 */

export function createSoundManager(store) {
  let ctx = null;

  function getContext() {
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function scheduleTone(audio, freq, startOffset, durationSec, type = "sine", gainVal = 0.08) {
    const now = audio.currentTime + startOffset;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + durationSec);
  }

  return {
    playCorrect() {
      if (!store.getSoundEnabled()) return false;
      const audio = getContext();
      if (!audio) return false;
      scheduleTone(audio, 784, 0, 0.24, "sine", 0.075);
      return true;
    },
    playLevelUp(isLockedAtTen = false) {
      if (!store.getSoundEnabled()) return false;
      const audio = getContext();
      if (!audio) return false;
      scheduleTone(audio, 659.25, 0, 0.18, "sine", 0.075);
      scheduleTone(audio, 880, 0.09, 0.28, "sine", 0.08);
      if (isLockedAtTen) {
        scheduleTone(audio, 1046.5, 0.19, 0.42, "sine", 0.09);
      }
      return true;
    },
    playWrong() {
      if (!store.getSoundEnabled()) return false;
      const audio = getContext();
      if (!audio) return false;
      // Crisp short "tách" click
      scheduleTone(audio, 220, 0, 0.07, "triangle", 0.085);
      scheduleTone(audio, 150, 0.05, 0.09, "square", 0.045);
      return true;
    },
    playAscension() {
      if (!store.getSoundEnabled()) return false;
      const audio = getContext();
      if (!audio) return false;
      // Celebratory ascending pentatonic bell arpeggio
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((freq, idx) => {
        scheduleTone(audio, freq, idx * 0.1, 0.45, "sine", 0.085);
      });
      return true;
    }
  };
}
