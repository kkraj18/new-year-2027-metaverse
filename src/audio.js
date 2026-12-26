const MUTE_STORAGE_KEY = 'gala_2027_audio_muted';

// Warm luxury gala chord progression: Fmaj7 -> Dm9 -> Bbmaj7 -> C9sus4
const CHORDS = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7 (F3 A3 C4 E4)
  [146.83, 220.0, 261.63, 329.63], // Dm9/7 (D3 A3 C4 E4)
  [116.54, 174.61, 220.0, 293.66], // Bbmaj7 (Bb2 F3 A3 D4)
  [130.81, 196.0, 233.08, 293.66], // C9sus (C3 G3 Bb3 D4)
];

const ARPEGGIOS = [
  [523.25, 659.25, 698.46, 880.0], // C5 E5 F5 A5
  [523.25, 587.33, 659.25, 880.0], // C5 D5 E5 A5
  [466.16, 587.33, 698.46, 880.0], // Bb4 D5 F5 A5
  [466.16, 523.25, 587.33, 783.99], // Bb4 C5 D5 G5
];

function createImpulseBuffer(ctx, duration = 2.4, decay = 2.2) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * duration);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      data[i] = (Math.random() * 2 - 1) * env * 0.65;
    }
  }
  return impulse;
}

export function createGalaAudio() {
  let ctx = null;
  let masterGain = null;
  let dryGain = null;
  let wetGain = null;
  let loopTimer = null;
  let chordIndex = 0;
  let isPlaying = false;
  let isMuted = false;

  try {
    isMuted = window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    isMuted = false;
  }

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    ctx = new AudioCtx();

    // Gentle compressor/limiter so music + chimes + fireworks sound rich without clipping
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.01;
    compressor.release.value = 0.25;

    masterGain = ctx.createGain();
    masterGain.gain.value = isMuted ? 0 : 0.78;

    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 4200;
    masterFilter.Q.value = 0.5;

    const convolver = ctx.createConvolver();
    convolver.buffer = createImpulseBuffer(ctx, 2.4, 2.2);

    dryGain = ctx.createGain();
    dryGain.gain.value = 0.85;
    wetGain = ctx.createGain();
    wetGain.gain.value = 0.55;

    dryGain.connect(masterFilter);
    wetGain.connect(convolver);
    convolver.connect(masterFilter);
    masterFilter.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    return ctx;
  }

  function schedulePadChord(freqs, startTime, duration) {
    if (!ctx || !dryGain || !wetGain) return;

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const oscHarm = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      oscHarm.type = 'triangle';
      oscHarm.frequency.setValueAtTime(freq * 1.003, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1250, startTime);

      // Rich, clearly audible velvet gala pad levels
      const peak = idx === 0 ? 0.16 : 0.105;
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peak, startTime + 0.75);
      gain.gain.setValueAtTime(peak * 0.85, startTime + duration - 1.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.4);

      osc.connect(filter);
      oscHarm.connect(filter);
      filter.connect(gain);
      gain.connect(dryGain);
      gain.connect(wetGain);

      osc.start(startTime);
      oscHarm.start(startTime);
      osc.stop(startTime + duration + 0.5);
      oscHarm.stop(startTime + duration + 0.5);
    });
  }

  function scheduleBellNote(freq, startTime, volume = 0.11, duration = 1.8) {
    if (!ctx || !dryGain || !wetGain) return;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2.0, startTime);

    const overGain = ctx.createGain();
    overGain.gain.value = 0.18;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(dryGain);
    gain.connect(wetGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.1);
    overtone.stop(startTime + duration + 0.1);
  }

  function playBar() {
    if (!ctx || !isPlaying || ctx.state !== 'running') return;
    const now = ctx.currentTime + 0.04;
    const barDuration = 5.0;

    const chord = CHORDS[chordIndex % CHORDS.length];
    const arp = ARPEGGIOS[chordIndex % ARPEGGIOS.length];
    chordIndex += 1;

    schedulePadChord(chord, now, barDuration);

    // Sparkling champagne harp melody notes
    const offsets = [0.2, 0.95, 1.75, 2.55, 3.35, 4.15];
    offsets.forEach((off, i) => {
      const note = arp[(i + (chordIndex % 2)) % arp.length];
      scheduleBellNote(note, now + off, i % 2 === 0 ? 0.115 : 0.088, 1.9);
    });
  }

  function beginLoop() {
    if (isPlaying) return;
    isPlaying = true;
    playBar();
    loopTimer = window.setInterval(playBar, 5000);
  }

  function start() {
    const audioCtx = ensureContext();
    if (!audioCtx) return false;

    const activate = () => {
      if (masterGain) {
        const t = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(t);
        masterGain.gain.linearRampToValueAtTime(isMuted ? 0 : 0.78, t + 0.35);
      }
      beginLoop();
    };

    if (audioCtx.state === 'running') {
      activate();
    } else {
      audioCtx.resume().then(activate).catch(() => {});
    }
    return true;
  }

  function setMuted(muted) {
    isMuted = Boolean(muted);
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, String(isMuted));
    } catch {
      // Ignore storage errors
    }

    if (!ctx || !masterGain) {
      if (!isMuted) start();
      return isMuted;
    }

    const applyGain = () => {
      const t = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(t);
      masterGain.gain.linearRampToValueAtTime(isMuted ? 0 : 0.78, t + 0.25);
      if (!isMuted && !isPlaying) beginLoop();
    };

    if (ctx.state === 'suspended' && !isMuted) {
      ctx.resume().then(applyGain).catch(() => {});
    } else {
      applyGain();
    }
    return isMuted;
  }

  function toggleMute() {
    return setMuted(!isMuted);
  }

  function playChime() {
    if (isMuted) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const trigger = () => {
      const now = audioCtx.currentTime + 0.02;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        scheduleBellNote(f, now + i * 0.085, 0.145, 1.85);
      });
    };

    if (audioCtx.state === 'running') {
      trigger();
    } else {
      audioCtx.resume().then(trigger).catch(() => {});
    }
  }

  function playFireworkSound() {
    if (isMuted) return;
    const audioCtx = ensureContext();
    if (!audioCtx || !dryGain || !wetGain) return;

    const trigger = () => {
      const now = audioCtx.currentTime;

      // Warm distant gala firework boom (sent to BOTH dry & reverb!)
      const boomOsc = audioCtx.createOscillator();
      const boomGain = audioCtx.createGain();
      boomOsc.type = 'sine';
      boomOsc.frequency.setValueAtTime(135, now);
      boomOsc.frequency.exponentialRampToValueAtTime(38, now + 0.44);
      boomGain.gain.setValueAtTime(0.0001, now);
      boomGain.gain.linearRampToValueAtTime(0.36, now + 0.015);
      boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
      boomOsc.connect(boomGain);
      boomGain.connect(dryGain);
      boomGain.connect(wetGain);
      boomOsc.start(now);
      boomOsc.stop(now + 0.56);

      // Sparkling golden crackle tail
      const noiseLen = Math.floor(audioCtx.sampleRate * 0.65);
      const buf = audioCtx.createBuffer(1, noiseLen, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / noiseLen, 2.0);
      }
      const noise = audioCtx.createBufferSource();
      noise.buffer = buf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1900;
      bp.Q.value = 0.65;
      const nGain = audioCtx.createGain();
      nGain.gain.value = 0.16;
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(dryGain);
      nGain.connect(wetGain);
      noise.start(now + 0.025);
    };

    if (audioCtx.state === 'running') {
      trigger();
    } else {
      audioCtx.resume().then(trigger).catch(() => {});
    }
  }

  return {
    start,
    toggleMute,
    setMuted,
    isMuted: () => isMuted,
    getState: () => ({
      contextState: ctx ? ctx.state : 'uninitialized',
      isPlaying,
      isMuted,
    }),
    playChime,
    playFireworkSound,
    dispose() {
      isPlaying = false;
      window.clearInterval(loopTimer);
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}
