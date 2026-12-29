/* =========================================================================
   LA SIRENA — Star Trek: Picard Web Audio Synthesizer
   Authentic multi-layered sci-fi sound effects (zero external MP3 files):
     - La Sirena rapid Pulse Phaser Cannons (FM plasma snap + crackle)
     - USS Titan-A Starfleet Phaser Arrays (shimmering dual-harmonic burst)
     - Photon & Quantum Torpedo launch whoosh + antimatter detonation boom
     - Dilithium chimes, Torpedo reload lock, Transporter beam shimmer,
       LCARS computer chirps, Shield deflection, EMP, Mega-Phaser & Red Alert
   ========================================================================= */

window.SoundFX = (() => {
  "use strict";

  let ctx = null;
  let muted = false;
  let noiseBuffer = null;
  let lastPhaserTime = 0;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      noiseBuffer = createNoiseBuffer(ctx);
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function createNoiseBuffer(audioCtx) {
    const length = audioCtx.sampleRate * 1.0;
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function setMuted(val) {
    muted = Boolean(val);
  }

  function isMuted() {
    return muted;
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
  function phaser(isTitan = false) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    if (now - lastPhaserTime < 0.065) return;
    lastPhaserTime = now;

    if (isTitan) {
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

      // Vibrato LFO for the classic Starfleet phaser shimmer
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

      // Weighty sub-snap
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

      // High-energy metallic FM grit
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

      // Tiny capacitor crackle on attack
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

    // 1) Resonant launch-tube thump + hollow descending sweep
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

    // 2) Bright antimatter/quantum ignition ping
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

    // 3) Plasma whoosh tail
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

  // Torpedo Ordnance Pickup Lock Chime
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

  // Dilithium crystal chime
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

  // Star Trek Transporter Beam-Up Shimmer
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

  // Authentic Star Trek: Picard Two-Stage Red Alert Klaxon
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

  // Shield deflection ripple sound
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

  // EMP Blast sweeping discharge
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

  // Mega-Phaser heavy Starfleet beam ignition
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

  // Upgrade purchase / mission victory fanfare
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
    lcarsBeep,
    phaser,
    torpedoLaunch,
    torpedoImpact,
    torpedoPickup,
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
