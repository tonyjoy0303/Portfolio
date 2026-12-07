/**
 * EVE Vocalization Engine (Ben Burtt Acoustic Design + RVC / RMVPE Formant Profile)
 *
 * Configured with:
 * - Rich Bass Resonance: Sub-acoustic chest resonance cavity (~120–220 Hz lowshelf boost + warm fundamental body)
 * - Ultra-slow, deliberate speed: Greatly reduced pacing (rate: 0.38 - 0.42) for stretched, measured articulation
 * - Active Volume Envelope with RMVPE pitch contouring
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type EveVocalType = 'greeting' | 'happy' | 'curious' | 'scanning' | 'acknowledge';

// Base pitch scaling with warm low harmonic support
const PITCH_SCALE = 1.05; // Balanced register allowing deep bass fullness

function applyF0Smoothing(frequencies: number[]): number[] {
  const result: number[] = [];
  const radius = 3;
  for (let i = 0; i < frequencies.length; i++) {
    const windowVals: number[] = [];
    for (let j = Math.max(0, i - radius); j <= Math.min(frequencies.length - 1, i + radius); j++) {
      windowVals.push(frequencies[j]);
    }
    windowVals.sort((a, b) => a - b);
    result.push(windowVals[Math.floor(windowVals.length / 2)]);
  }
  return result;
}

/**
 * Creates EVE's acoustic resonance chamber with deep, heavy bass enhancement
 * and metallic pipe formant characteristics.
 */
function createMetalTubeResonator(ctx: AudioContext, destination: AudioNode) {
  // 1. Deep Bass / Low-End Chest Cavity Booster (Lowshelf at 180 Hz, +8dB)
  const bassBoost = ctx.createBiquadFilter();
  bassBoost.type = 'lowshelf';
  bassBoost.frequency.value = 180;
  bassBoost.gain.value = 9.5; // Strong deep bass warmth

  // 2. Sub-bass acoustic body filter (Peaking filter at 130 Hz for heavy warm resonance)
  const subBody = ctx.createBiquadFilter();
  subBody.type = 'peaking';
  subBody.frequency.value = 135;
  subBody.Q.value = 2.2;
  subBody.gain.value = 8.0;

  // 3. Resonant Pipe Formant 1 (~1100 Hz, Q: 6.5)
  const pipeFormant1 = ctx.createBiquadFilter();
  pipeFormant1.type = 'bandpass';
  pipeFormant1.frequency.value = 1100;
  pipeFormant1.Q.value = 6.5;

  // 4. Resonant Pipe Formant 2 (~2600 Hz, Q: 7.0)
  const pipeFormant2 = ctx.createBiquadFilter();
  pipeFormant2.type = 'bandpass';
  pipeFormant2.frequency.value = 2600;
  pipeFormant2.Q.value = 7.0;

  // Direct clean path
  const tubeMixer = ctx.createGain();
  const directGain = ctx.createGain();
  const pipe1Gain = ctx.createGain();
  const pipe2Gain = ctx.createGain();

  directGain.gain.value = 0.65;
  pipe1Gain.gain.value = 0.35;
  pipe2Gain.gain.value = 0.22;

  // Routing with bass chain
  tubeMixer.connect(bassBoost);
  bassBoost.connect(subBody);

  subBody.connect(directGain);
  directGain.connect(destination);

  subBody.connect(pipeFormant1);
  pipeFormant1.connect(pipe1Gain);
  pipe1Gain.connect(destination);

  subBody.connect(pipeFormant2);
  pipeFormant2.connect(pipe2Gain);
  pipe2Gain.connect(destination);

  return tubeMixer;
}

/**
 * Synthesizes deep, slow EVE vocalizations with heavy bass foundation.
 */
export function playEveVocalization(type: EveVocalType = 'greeting') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const masterOut = ctx.createGain();
    masterOut.connect(ctx.destination);

    const tubeInput = createMetalTubeResonator(ctx, masterOut);

    if (type === 'greeting') {
      // Signature EVE call: "E-vaaa~", slowed down and enriched with deep bass sub-harmonics
      const baseFrequencies = [580, 740, 880, 710];
      const scaledFreqs = applyF0Smoothing(baseFrequencies.map((f) => f * PITCH_SCALE));

      // 1. Primary vocal body
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';

      // Slow deep vibrato LFO
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(4.2, now); // Slow deliberate vibrato
      lfoGain.gain.setValueAtTime(16, now);
      lfo.connect(osc.frequency);

      // Syllable 1 ("E-") - stretched time (0.0s -> 0.42s)
      osc.frequency.setValueAtTime(scaledFreqs[0], now);
      osc.frequency.exponentialRampToValueAtTime(scaledFreqs[1], now + 0.38);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.45);

      // Syllable 2 ("-vaaa~") - stretched time (0.50s -> 1.85s)
      osc.frequency.setValueAtTime(scaledFreqs[2], now + 0.50);
      osc.frequency.exponentialRampToValueAtTime(scaledFreqs[3], now + 1.65);

      gain.gain.linearRampToValueAtTime(0.28, now + 0.65);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.95);

      osc.connect(gain);
      gain.connect(tubeInput);

      // 2. Heavy Sub-Bass Subharmonic Oscillator (1 octave below for deep resonant body)
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(scaledFreqs[0] * 0.5, now);
      subOsc.frequency.exponentialRampToValueAtTime(scaledFreqs[1] * 0.5, now + 0.38);
      subOsc.frequency.setValueAtTime(scaledFreqs[2] * 0.5, now + 0.50);
      subOsc.frequency.exponentialRampToValueAtTime(scaledFreqs[3] * 0.5, now + 1.65);

      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.18, now + 0.10);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.90);

      subOsc.connect(subGain);
      subGain.connect(tubeInput);

      lfo.start(now);
      osc.start(now);
      subOsc.start(now);

      lfo.stop(now + 2.0);
      osc.stop(now + 2.0);
      subOsc.stop(now + 2.0);

    } else if (type === 'happy') {
      // Warm, deliberate exclamations with deep bass undertones
      const baseNotes = [440.0, 587.33, 739.99]; // A4, D5, F#5 (richer, deeper fundamental notes)
      const notes = baseNotes.map((f) => f * PITCH_SCALE);

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const startTime = now + idx * 0.28; // Very slow spacing

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.05, startTime + 0.35);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.24, startTime + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.42);

        osc.connect(gain);
        gain.connect(tubeInput);

        // Sub-bass layer
        const sub = ctx.createOscillator();
        const subG = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(freq * 0.5, startTime);
        subG.gain.setValueAtTime(0.001, startTime);
        subG.gain.linearRampToValueAtTime(0.14, startTime + 0.08);
        subG.gain.exponentialRampToValueAtTime(0.001, startTime + 0.40);

        sub.connect(subG);
        subG.connect(tubeInput);

        osc.start(startTime);
        sub.start(startTime);
        osc.stop(startTime + 0.45);
        sub.stop(startTime + 0.45);
      });

    } else if (type === 'curious') {
      // Slow, deep humming inquiry ("Hmm~?")
      const startFreq = 480 * PITCH_SCALE;
      const endFreq = 840 * PITCH_SCALE;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';

      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 1.1);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.26, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

      osc.connect(gain);
      gain.connect(tubeInput);

      // Deep sub-bass accompaniment
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(startFreq * 0.5, now);
      sub.frequency.exponentialRampToValueAtTime(endFreq * 0.5, now + 1.1);
      subG.gain.setValueAtTime(0.001, now);
      subG.gain.linearRampToValueAtTime(0.16, now + 0.20);
      subG.gain.exponentialRampToValueAtTime(0.001, now + 1.20);

      sub.connect(subG);
      subG.connect(tubeInput);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 1.3);
      sub.stop(now + 1.3);

    } else if (type === 'acknowledge') {
      // Deep, slow, soothing acknowledgment ("Mmm~")
      const startFreq = 540 * PITCH_SCALE;
      const peakFreq = 640 * PITCH_SCALE;
      const endFreq = 510 * PITCH_SCALE;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';

      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.linearRampToValueAtTime(peakFreq, now + 0.35);
      osc.frequency.linearRampToValueAtTime(endFreq, now + 0.90);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.25, now + 0.10);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);

      osc.connect(gain);
      gain.connect(tubeInput);

      // Sub-bass layer
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(startFreq * 0.5, now);
      sub.frequency.linearRampToValueAtTime(peakFreq * 0.5, now + 0.35);
      sub.frequency.linearRampToValueAtTime(endFreq * 0.5, now + 0.90);
      subG.gain.setValueAtTime(0.001, now);
      subG.gain.linearRampToValueAtTime(0.16, now + 0.12);
      subG.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

      sub.connect(subG);
      subG.connect(tubeInput);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 1.1);
      sub.stop(now + 1.1);

    } else if (type === 'scanning') {
      // Deep resonance radar sweep
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';

      osc.frequency.setValueAtTime(320 * PITCH_SCALE, now);
      osc.frequency.exponentialRampToValueAtTime(780 * PITCH_SCALE, now + 0.5);

      gain.gain.setValueAtTime(0.20, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      osc.connect(gain);
      gain.connect(tubeInput);

      osc.start(now);
      osc.stop(now + 0.7);
    }
  } catch {
    // Graceful fallback
  }
}

/**
 * Pre-cached voice for optional speech synthesis pairing
 */
let cachedVoice: SpeechSynthesisVoice | null = null;
function getWarmVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  // Search for warm, deeper voices (Google US English, Samantha, Karen, Alex, Daniel)
  const keywords = ['google us english', 'samantha', 'karen', 'victoria', 'zira', 'alex', 'female'];
  const match =
    voices.find((v) => {
      if (!v.lang.startsWith('en')) return false;
      const lower = v.name.toLowerCase();
      return keywords.some((k) => lower.includes(k));
    }) ||
    voices.find((v) => v.lang.startsWith('en')) ||
    voices[0];

  if (match) cachedVoice = match;
  return match;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  getWarmVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = null;
    getWarmVoice();
  };
}

/**
 * Speaks text with increased bass resonance and very slow, deliberate speech speed.
 */
export function speakRobotic(text: string, emotion: EveVocalType = 'greeting') {
  // 1. Play deep bass-resonant tube acoustic vocalization
  const isEvaGreeting = text.toLowerCase().includes('eva');
  const vocalType: EveVocalType = isEvaGreeting ? 'greeting' : emotion === 'greeting' ? 'happy' : emotion;
  playEveVocalization(vocalType);

  // 2. Play speech utterance with heavy bass pitch & very slow rate
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  try {
    getAudioContext();
    window.speechSynthesis.cancel();

    let spokenText = text.replace(/[!?,]/g, '').trim();
    if (spokenText.toLowerCase().includes('eva')) {
      spokenText = 'Eva';
    }

    const utterance = new SpeechSynthesisUtterance(spokenText);

    // BASS & SPEED ADJUSTMENT:
    // pitch: 0.78 - lowered into deep, resonant bass chest voice
    // rate: 0.38 - very slow, stretched mechanical articulation
    utterance.pitch = 0.78;
    utterance.rate = 0.38;
    utterance.volume = 1.0;

    const voice = getWarmVoice();
    if (voice) {
      utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Fallback handled
  }
}
