/* =========================================================================
   LA SIRENA — Star Trek: Picard Web Audio Synthesizer & Dynamic Soundtrack
   Authentic multi-layered sci-fi sound effects + procedural dynamic music
   (zero external audio files):
     - La Sirena rapid Pulse Phaser Cannons (FM plasma snap + crackle)
     - USS Titan-A Starfleet Phaser Arrays (shimmering dual-harmonic burst)
     - USS Enterprise-D Type-X Galaxy Phasers (iconic warm resonant sweep)
     - Photon & Quantum Torpedo launch whoosh + antimatter detonation boom
     - Warp-jump engage, Crew Comms Hail, Power-Up, Combo Up, Portal Rift,
       Borg Cutting Beam, Jupiter Thunder, Transporter shimmer & Red Alert
     - Dynamic Procedural Synth Soundtrack (Hangar / Battle / Boss modes)
   ========================================================================= */

window.SoundFX = (() => {
  "use strict";

  let ctx = null;
  let sfxMuted = false;
  let musicMuted = false;
  let noiseBuffer = null;
  let lastPhaserTime = 0;

  // Dynamic Music Engine state
  let musicGain = null;
  let musicMode = "off"; // "off" | "paused" | "hangar" | "battle" | "boss"
  let musicTimer = null;
  let musicStep = 0;

  function ensureContext(forMusic = false) {
    if (!forMusic && sfxMuted) return null;
    if (forMusic && musicMuted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      noiseBuffer = createNoiseBuffer(ctx);
      musicGain = ctx.createGain();
      musicGain.gain.setValueAtTime(musicMuted ? 0 : 0.14, ctx.currentTime);
      musicGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function createNoiseBuffer(audioCtx) {
    const length = audioCtx.sampleRate * 1.2;
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function setMuted(val) {
    sfxMuted = Boolean(val);
  }

  function isMuted() {
    return sfxMuted;
  }

  function setMusicMuted(val) {
    musicMuted = Boolean(val);
    if (ctx && musicGain) {
      const now = ctx.currentTime;
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setTargetAtTime(
        musicMuted || musicMode === "off" || musicMode === "paused" ? 0.0001 : 0.15,
        now,
        0.08
      );
    }
    if (!musicMuted && musicMode !== "off" && musicMode !== "paused") {
      startMusicLoop();
    }
  }

  function isMusicMuted() {
    return musicMuted;
  }

  // -----------------------------------------------------------------------
  // DYNAMIC PROCEDURAL STAR TREK SYNTH SOUNDTRACK
  // -----------------------------------------------------------------------
  const MIDI_TO_HZ = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function playMusicNote(freq, dur, type, vol, cutoff = 1200, attack = 0.02) {
    if (!ctx || !musicGain || musicMuted || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(160, cutoff * 0.45), now + dur);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    filter.connect(g);
    g.connect(musicGain);

    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  function tickMusic() {
    if (!ctx || ctx.state !== "running" || musicMuted) return;
    if (musicMode === "off" || musicMode === "paused") return;

    const s = musicStep++;

    if (musicMode === "hangar") {
      // Warm Starfleet bridge ambient pad (every 8 ticks = ~2.0s)
      const chords = [
        [50, 57, 62, 65], // Dm7
        [48, 55, 60, 64], // Cmaj
        [46, 53, 58, 62], // Bbmaj7
        [45, 52, 57, 61], // A7sus / A
      ];
      if (s % 16 === 0) {
        const chord = chords[(s / 16) % chords.length];
        chord.forEach((m, idx) => {
          playMusicNote(MIDI_TO_HZ(m), 3.6, idx === 0 ? "triangle" : "sine", idx === 0 ? 0.24 : 0.12, 950, 0.45);
        });
      }
      // Subtle heroic Picard-like fifth chime every 8 steps
      if (s % 8 === 4) {
        const lead = [69, 74, 72, 67, 69, 76, 74, 65];
        const note = lead[Math.floor(s / 8) % lead.length];
        playMusicNote(MIDI_TO_HZ(note), 1.1, "sine", 0.09, 1800, 0.08);
      }
    } else if (musicMode === "battle") {
      // Driving heroic sci-fi pulse bass + arpeggio (~128 BPM 8th notes)
      const bassProg = [38, 38, 38, 38, 34, 34, 36, 36]; // D2, Bb1, C2
      const bar = Math.floor(s / 8) % bassProg.length;
      const root = bassProg[bar];
      const oct = s % 2 === 0 ? 0 : 12;
      playMusicNote(MIDI_TO_HZ(root + oct), 0.19, "sawtooth", s % 2 === 0 ? 0.22 : 0.11, 640, 0.008);

      // Subtle sci-fi synth arp
      const arpOffsets = [0, 7, 12, 15, 12, 7, 10, 12];
      const arpNote = root + 24 + arpOffsets[s % arpOffsets.length];
      if (s % 2 === 0) {
        playMusicNote(MIDI_TO_HZ(arpNote), 0.22, "triangle", 0.085, 1450, 0.01);
      }

      // Heroic Starfleet brass-like swell every 16 steps
      if (s % 16 === 0) {
        const melody = [62, 69, 67, 65, 62, 70, 69, 67];
        const mNote = melody[(s / 16) % melody.length];
        playMusicNote(MIDI_TO_HZ(mNote), 1.4, "sawtooth", 0.09, 1100, 0.12);
        playMusicNote(MIDI_TO_HZ(mNote - 5), 1.4, "triangle", 0.07, 900, 0.14);
      }
    } else if (musicMode === "boss") {
      // Urgent Red Alert / Borg Boss tension ostinato
      const riff = [38, 38, 45, 38, 39, 38, 44, 41]; // Phrygian dark tension D-Eb
      const note = riff[s % riff.length];
      playMusicNote(MIDI_TO_HZ(note), 0.16, "sawtooth", 0.25, 820, 0.006);

      // Sharp percussive high pulse on offbeats
      if (s % 4 === 2) {
        playMusicNote(MIDI_TO_HZ(note + 24), 0.12, "square", 0.065, 1700, 0.005);
      }
      // Deep brass dread chords every 8 steps
      if (s % 8 === 0) {
        const chordRoots = [50, 51, 50, 53];
        const cr = chordRoots[(s / 8) % chordRoots.length];
        playMusicNote(MIDI_TO_HZ(cr), 0.95, "sawtooth", 0.11, 780, 0.04);
        playMusicNote(MIDI_TO_HZ(cr + 7), 0.95, "sawtooth", 0.08, 780, 0.04);
      }
    }
  }

  function startMusicLoop() {
    if (musicTimer) clearInterval(musicTimer);
    if (musicMode === "off" || musicMode === "paused" || musicMuted) return;
    const intervalMs = musicMode === "boss" ? 175 : musicMode === "battle" ? 215 : 260;
    musicTimer = setInterval(tickMusic, intervalMs);
  }

  function setMusicMode(mode) {
    if (musicMode === mode) return;
    musicMode = mode;
    musicStep = 0;

    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }

    if (ctx && musicGain) {
      const now = ctx.currentTime;
      musicGain.gain.cancelScheduledValues(now);
      const target =
        musicMuted || mode === "off" || mode === "paused"
          ? 0.0001
          : mode === "hangar"
          ? 0.13
          : mode === "boss"
          ? 0.17
          : 0.15;
      musicGain.gain.setTargetAtTime(target, now, 0.12);
    }

    if (!musicMuted && mode !== "off" && mode !== "paused") {
      startMusicLoop();
    }
  }

  function unlockAudio() {
    const c = ensureContext(true);
    if (c && !musicMuted && musicMode !== "off" && musicMode !== "paused" && !musicTimer) {
      startMusicLoop();
    }
  }

  // Crisp Star Trek LCARS computer chirp
  function lcarsBeep(freq = 780, duration = 0.065) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  // -----------------------------------------------------------------------
  // STAR TREK: PICARD SHIP WEAPONS
  // -----------------------------------------------------------------------
  function phaser(shipType = "la_sirena") {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    if (now - lastPhaserTime < 0.062) return;
    lastPhaserTime = now;

    if (shipType === "enterprise_d") {
      // USS ENTERPRISE-D: Classic warm Type-X Galaxy-class phaser array sweep!
      const dur = 0.155;
      const master = c.createGain();
      master.gain.setValueAtTime(0.001, now);
      master.gain.linearRampToValueAtTime(0.095, now + 0.014);
      master.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1250, now);
      bp.frequency.exponentialRampToValueAtTime(840, now + dur);
      bp.Q.setValueAtTime(2.6, now);

      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      lfo.frequency.setValueAtTime(48, now);
      lfoGain.gain.setValueAtTime(42, now);
      lfo.connect(lfoGain);

      [720, 1080, 1440].forEach((baseF, idx) => {
        const osc = c.createOscillator();
        osc.type = idx === 2 ? "triangle" : "sawtooth";
        osc.frequency.setValueAtTime(baseF, now);
        osc.frequency.exponentialRampToValueAtTime(baseF * 0.84, now + dur);
        lfoGain.connect(osc.frequency);
        osc.connect(bp);
        osc.start(now);
        osc.stop(now + dur + 0.015);
      });

      lfo.start(now);
      lfo.stop(now + dur + 0.015);
      bp.connect(master);
      master.connect(c.destination);
    } else if (shipType === "titan_a" || shipType === true) {
      // USS TITAN-A: Authentic Starfleet resonant dual-harmonic phaser burst
      const dur = 0.135;
      const master = c.createGain();
      master.gain.setValueAtTime(0.001, now);
      master.gain.linearRampToValueAtTime(0.095, now + 0.012);
      master.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1480, now);
      bp.frequency.exponentialRampToValueAtTime(980, now + dur);
      bp.Q.setValueAtTime(3.0, now);

      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      lfo.frequency.setValueAtTime(62, now);
      lfoGain.gain.setValueAtTime(55, now);
      lfo.connect(lfoGain);

      [960, 1445].forEach((baseF) => {
        const osc = c.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(baseF, now);
        osc.frequency.exponentialRampToValueAtTime(baseF * 0.72, now + dur);
        lfoGain.connect(osc.frequency);
        osc.connect(bp);
        osc.start(now);
        osc.stop(now + dur + 0.01);
      });

      const snap = c.createOscillator();
      const snapGain = c.createGain();
      snap.type = "triangle";
      snap.frequency.setValueAtTime(460, now);
      snap.frequency.exponentialRampToValueAtTime(150, now + 0.065);
      snapGain.gain.setValueAtTime(0.07, now);
      snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      snap.connect(snapGain);
      snapGain.connect(c.destination);
      snap.start(now);
      snap.stop(now + 0.075);

      lfo.start(now);
      lfo.stop(now + dur + 0.01);
      bp.connect(master);
      master.connect(c.destination);
    } else {
      // LA SIRENA: Punchy Picard-era Pulse Phaser Cannon (FM sweep + crackle)
      const dur = 0.095;
      const carrier = c.createOscillator();
      const mod = c.createOscillator();
      const modGain = c.createGain();
      const bp = c.createBiquadFilter();
      const gain = c.createGain();

      carrier.type = "sawtooth";
      carrier.frequency.setValueAtTime(1650, now);
      carrier.frequency.exponentialRampToValueAtTime(320, now + dur);

      mod.type = "sine";
      mod.frequency.setValueAtTime(420, now);
      modGain.gain.setValueAtTime(280, now);
      modGain.gain.exponentialRampToValueAtTime(20, now + dur);
      mod.connect(modGain);
      modGain.connect(carrier.frequency);

      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1350, now);
      bp.frequency.exponentialRampToValueAtTime(520, now + dur);
      bp.Q.setValueAtTime(2.2, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.105, now + 0.007);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      carrier.connect(bp);
      bp.connect(gain);
      gain.connect(c.destination);

      carrier.start(now);
      mod.start(now);
      carrier.stop(now + dur + 0.01);
      mod.stop(now + dur + 0.01);

      if (noiseBuffer) {
        const n = c.createBufferSource();
        n.buffer = noiseBuffer;
        const hp = c.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(2400, now);
        const ng = c.createGain();
        ng.gain.setValueAtTime(0.055, now);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);
        n.connect(hp);
        hp.connect(ng);
        ng.connect(c.destination);
        n.start(now);
        n.stop(now + 0.03);
      }
    }
  }

  // Iconic Star Trek Photon / Quantum Torpedo Launch
  function torpedoLaunch(isQuantum = false) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const dur = 0.34;

    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    const bp = c.createBiquadFilter();
    const gain = c.createGain();

    osc1.type = "sawtooth";
    osc2.type = "triangle";
    const fStart = isQuantum ? 1120 : 840;
    const fEnd = isQuantum ? 175 : 125;
    osc1.frequency.setValueAtTime(fStart, now);
    osc1.frequency.exponentialRampToValueAtTime(fEnd, now + dur);
    osc2.frequency.setValueAtTime(fStart * 0.5, now);
    osc2.frequency.exponentialRampToValueAtTime(fEnd * 0.65, now + dur);

    bp.type = "bandpass";
    bp.frequency.setValueAtTime(isQuantum ? 1400 : 1050, now);
    bp.frequency.exponentialRampToValueAtTime(240, now + dur);
    bp.Q.setValueAtTime(3.6, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc1.connect(bp);
    osc2.connect(bp);
    bp.connect(gain);
    gain.connect(c.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.02);
    osc2.stop(now + dur + 0.02);

    const ping = c.createOscillator();
    const pingGain = c.createGain();
    ping.type = "sine";
    ping.frequency.setValueAtTime(isQuantum ? 2100 : 1520, now);
    ping.frequency.exponentialRampToValueAtTime(isQuantum ? 720 : 480, now + 0.14);
    pingGain.gain.setValueAtTime(0.11, now);
    pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    ping.connect(pingGain);
    pingGain.connect(c.destination);
    ping.start(now);
    ping.stop(now + 0.16);

    if (noiseBuffer) {
      const n = c.createBufferSource();
      n.buffer = noiseBuffer;
      const lp = c.createBiquadFilter();
      lp.type = "bandpass";
      lp.frequency.setValueAtTime(1800, now);
      lp.frequency.exponentialRampToValueAtTime(320, now + 0.28);
      lp.Q.setValueAtTime(1.5, now);
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.14, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      n.connect(lp);
      lp.connect(ng);
      ng.connect(c.destination);
      n.start(now);
      n.stop(now + 0.3);
    }
  }

  // Heavy Torpedo Splash Detonation Boom
  function torpedoImpact() {
    const c = ensureContext();
    if (!c || !noiseBuffer) return;
    const now = c.currentTime;
    const dur = 0.65;

    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1850, now);
    lp.frequency.exponentialRampToValueAtTime(95, now + dur);

    const g = c.createGain();
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    const sub = c.createOscillator();
    const sg = c.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(115, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.55);
    sg.gain.setValueAtTime(0.3, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
    sub.connect(sg);
    sg.connect(c.destination);
    sub.start(now);
    sub.stop(now + 0.6);
  }

  function torpedoPickup() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [660, 990, 1320].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      const t0 = now + i * 0.045;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.12, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.15);
    });
  }

  // Star Trek Warp Engage swoosh + sub bass drop
  function warpJump() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const dur = 0.72;

    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.24);
    osc.frequency.exponentialRampToValueAtTime(64, now + dur);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);

    if (noiseBuffer) {
      const n = c.createBufferSource();
      n.buffer = noiseBuffer;
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(300, now);
      bp.frequency.exponentialRampToValueAtTime(3200, now + 0.28);
      bp.frequency.exponentialRampToValueAtTime(220, now + dur);
      bp.Q.setValueAtTime(2.0, now);
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.16, now + 0.22);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(c.destination);
      n.start(now);
      n.stop(now + dur + 0.02);
    }
  }

  // Starfleet Crew Comms Hail Chirp
  function commsHail() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const notes = [
      { f: 1046.5, t: 0, d: 0.055 },
      { f: 1396.9, t: 0.065, d: 0.055 },
      { f: 1568.0, t: 0.13, d: 0.09 },
    ];
    notes.forEach((n) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(n.f, now + n.t);
      g.gain.setValueAtTime(0.001, now + n.t);
      g.gain.linearRampToValueAtTime(0.085, now + n.t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.01);
    });
  }

  // In-flight Power-Up Pickup Chime
  function powerup() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [587.3, 880, 1174.6, 1760].forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      const t0 = now + i * 0.04;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.11, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.17);
    });
  }

  // Combo Multiplier Tier Up
  function comboUp(mult = 2) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const base = 520 + mult * 110;
    [base, base * 1.25].forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      const t0 = now + i * 0.045;
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.08, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.13);
    });
  }

  // Shrike Subspace Portal Rift Tear
  function portalRift() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.42);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(640, now);
    bp.Q.setValueAtTime(4.0, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
    osc.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  // Borg Cutting / Conduit Beam Ignition
  function cuttingBeam() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [165, 332].forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = idx === 0 ? "sawtooth" : "square";
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 1.08, now + 0.75);
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(720, now);
      bp.Q.setValueAtTime(2.5, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.11 : 0.045, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      osc.connect(bp);
      bp.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.88);
    });
  }

  // Jupiter Storm distant lightning rumble
  function thunder() {
    const c = ensureContext();
    if (!c || !noiseBuffer) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(360, now);
    lp.frequency.exponentialRampToValueAtTime(70, now + 0.85);
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    src.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    src.start(now);
    src.stop(now + 0.92);
  }

  // Layered sci-fi explosion (filtered noise + sub thump)
  function explosion(big = false) {
    const c = ensureContext();
    if (!c || !noiseBuffer) return;
    const now = c.currentTime;
    const dur = big ? 0.58 : 0.28;

    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(big ? 1200 : 1550, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + dur);

    const gain = c.createGain();
    gain.gain.setValueAtTime(big ? 0.25 : 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    const sub = c.createOscillator();
    const subGain = c.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(big ? 130 : 165, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + dur * 0.85);
    subGain.gain.setValueAtTime(big ? 0.25 : 0.13, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.85);

    sub.connect(subGain);
    subGain.connect(c.destination);
    sub.start(now);
    sub.stop(now + dur);
  }

  function crystal() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [880, 1320].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      const t0 = now + idx * 0.035;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t0 + 0.11);

      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.085, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.13);
    });
  }

  function transporter() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.5];

    freqs.forEach((f, idx) => {
      const osc = c.createOscillator();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      const gain = c.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(f * 0.92, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.15, now + 0.65);

      lfo.type = "sine";
      lfo.frequency.setValueAtTime(16 + idx * 3, now);
      lfoGain.gain.setValueAtTime(22, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.048, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.75);
      lfo.stop(now + 0.75);
    });
  }

  function redAlertPulse() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    [0, 0.25].forEach((offset, stage) => {
      const t0 = now + offset;
      const osc = c.createOscillator();
      const lp = c.createBiquadFilter();
      const gain = c.createGain();

      osc.type = "sawtooth";
      const low = stage === 0 ? 415 : 465;
      const high = stage === 0 ? 730 : 815;
      osc.frequency.setValueAtTime(low, t0);
      osc.frequency.exponentialRampToValueAtTime(high, t0 + 0.2);

      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1550, t0);

      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.11, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  }

  function shieldHit() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(560, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.16);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  function empBlast() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.55);

    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(200, now + 0.55);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  function megaBeam() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [220, 330, 660].forEach((f, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = idx === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 1.18, now + 0.45);
      osc.frequency.linearRampToValueAtTime(f * 0.92, now + 1.35);

      const filter = c.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(850, now);
      filter.Q.setValueAtTime(1.5, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.12 : 0.055, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 1.45);
    });
  }

  function upgradeChime() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      const t0 = now + i * 0.06;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.11, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.19);
    });
  }

  return {
    setMuted,
    isMuted,
    setMusicMuted,
    isMusicMuted,
    setMusicMode,
    unlockAudio,
    lcarsBeep,
    phaser,
    torpedoLaunch,
    torpedoImpact,
    torpedoPickup,
    warpJump,
    commsHail,
    powerup,
    comboUp,
    portalRift,
    cuttingBeam,
    thunder,
    explosion,
    crystal,
    transporter,
    redAlertPulse,
    shieldHit,
    empBlast,
    megaBeam,
    upgradeChime,
  };
})();
