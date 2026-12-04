// audio.js — tiny synthesized sounds, made with the Web Audio API, no files.
// One job: give thrust, scans and discoveries a sound, without loading anything.

export function createAudio() {
  let context = null;

  /** Start the audio context on the first user gesture; safe to call any time. */
  function unlock() {
    if (context) {
      if (context.state === 'suspended') context.resume().catch(() => {});
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      context = new AudioContext();
    } catch {
      context = null;
    }
  }

  /** One short tone: frequency, seconds, shape and volume. */
  function tone(freq, seconds, type, volume) {
    if (!context) return;
    try {
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume || 0.08, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + seconds);
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start();
      osc.stop(context.currentTime + seconds);
    } catch {
      // Sound is garnish: a failure here never stops the game.
    }
  }

  return {
    unlock,
    /** A soft click for selecting a star. */
    click() { tone(660, 0.08, 'triangle', 0.05); },
    /** A rising sweep when the engines burn. */
    thrust() { tone(180, 0.35, 'sawtooth', 0.05); tone(320, 0.3, 'sine', 0.04); },
    /** A ping that answers when a scan lands. */
    scan() { tone(880, 0.18, 'sine', 0.07); tone(1320, 0.22, 'sine', 0.05); },
    /** A little chord when a discovery lands. */
    discovery() { tone(523, 0.3, 'sine', 0.08); tone(784, 0.35, 'sine', 0.07); tone(1046, 0.4, 'sine', 0.06); },
    /** A low thud when a hazard hits. */
    hazard() { tone(110, 0.3, 'square', 0.07); },
    /** A bright coin-chime when a mission pays out. */
    payout() { tone(988, 0.15, 'triangle', 0.08); tone(1319, 0.25, 'triangle', 0.07); },
  };
}
