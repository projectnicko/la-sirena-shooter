/* =========================================================================
   LA SIRENA — Star Trek: Picard Vertical Space Shooter (Expanded Edition)
   Features:
     - 6 Full ~90-Second Campaign Sectors (Deep Space -> Jupiter Storm)
       including Picard Season 2 Starfleet Fleet (Reliant, Inquiry, Stargazer)
       + Frontier Day Excelsior-II + Borg Queen's Supercube Finale
     - Endless "Frontier Day" Survival Mode with scaling waves & bosses
     - 3 Playable Hero Ships: La Sirena, USS Titan-A, USS Enterprise-D
     - 5 Permanent Upgrade Tracks + 24 Starfleet Mission Medals
     - Combo Multiplier, In-Flight Power-Ups, Crew Comms Hails, Warp Jumps
     - Signature Boss Phase-2 Attacks (Shrike Portal Rift, Cutting Beams, etc.)
     - Dynamic Synth Soundtrack, Pause + Auto-Pause, Keyboard, Haptics, HUD Flip
   ========================================================================= */

(() => {
  "use strict";

  // Register PWA Service Worker when running over HTTP/HTTPS
  if (
    "serviceWorker" in navigator &&
    (location.protocol === "http:" || location.protocol === "https:")
  ) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  const SPRITES = window.SpriteBank.init();
  const SFX = window.SoundFX;

  // -------------------------------------------------------------------------
  // 1. CANVAS & DOM REFERENCES
  // -------------------------------------------------------------------------
  const gameShell = document.getElementById("gameShell");
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const pauseBtn = document.getElementById("pauseBtn");
  const musicBtn = document.getElementById("musicBtn");
  const musicLabel = document.getElementById("musicLabel");
  const muteBtn = document.getElementById("muteBtn");
  const muteLabel = document.getElementById("muteLabel");

  const hudTop = document.getElementById("hudTop");
  const hudShipTag = document.getElementById("hudShipTag");
  const hudSectorTag = document.getElementById("hudSectorTag");
  const verticalGauge = document.getElementById("verticalGauge");
  const healthText = document.getElementById("healthText");
  const healthFill = document.getElementById("healthFill");
  const scoreText = document.getElementById("scoreText");
  const crystalCountEl = document.getElementById("crystalCount");
  const podCountEl = document.getElementById("podCount");
  const modeBadge = document.getElementById("modeBadge");
  const modeText = document.getElementById("modeText");
  const slowMoMeter = document.getElementById("slowMoMeter");
  const slowMoFill = document.getElementById("slowMoFill");
  const startHint = document.getElementById("startHint");

  const comboBadge = document.getElementById("comboBadge");
  const comboText = document.getElementById("comboText");
  const comboFill = document.getElementById("comboFill");
  const overchargeBadge = document.getElementById("overchargeBadge");
  const overchargeTimerEl = document.getElementById("overchargeTimer");

  const commsBanner = document.getElementById("commsBanner");
  const commsTag = document.getElementById("commsTag");
  const commsSpeaker = document.getElementById("commsSpeaker");
  const commsText = document.getElementById("commsText");

  const bossBarWrap = document.getElementById("bossBarWrap");
  const bossNameEl = document.getElementById("bossNameEl");
  const bossExtraEl = document.getElementById("bossExtraEl");
  const bossHpText = document.getElementById("bossHpText");
  const bossFill = document.getElementById("bossFill");

  const waveBanner = document.getElementById("waveBanner");
  const waveKicker = document.getElementById("waveKicker");
  const waveTitle = document.getElementById("waveTitle");
  const redAlertBanner = document.getElementById("redAlertBanner");
  const alertSubText = document.getElementById("alertSubText");

  const abilityDock = document.getElementById("abilityDock");
  const btnShield = document.getElementById("btnShield");
  const btnEmp = document.getElementById("btnEmp");
  const btnMega = document.getElementById("btnMega");
  const countShield = document.getElementById("countShield");
  const countEmp = document.getElementById("countEmp");
  const countMega = document.getElementById("countMega");

  const torpedoBtn = document.getElementById("torpedoBtn");
  const torpTypeLabel = document.getElementById("torpTypeLabel");
  const torpedoCountEl = document.getElementById("torpedoCount");

  // Pause overlay
  const pauseScreen = document.getElementById("pauseScreen");
  const pauseSub = document.getElementById("pauseSub");
  const pauseSfxBtn = document.getElementById("pauseSfxBtn");
  const pauseMusicBtn = document.getElementById("pauseMusicBtn");
  const pauseHapticsBtn = document.getElementById("pauseHapticsBtn");
  const pauseHandBtn = document.getElementById("pauseHandBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const abortBtn = document.getElementById("abortBtn");

  // Hangar UI
  const hangarScreen = document.getElementById("hangarScreen");
  const hangarDilithium = document.getElementById("hangarDilithium");
  const hangarBestScore = document.getElementById("hangarBestScore");
  const hangarMedals = document.getElementById("hangarMedals");
  const hangarWins = document.getElementById("hangarWins");
  const sectorDescLine = document.getElementById("sectorDescLine");
  const shipPerkLine = document.getElementById("shipPerkLine");
  const launchBtn = document.getElementById("launchBtn");
  const launchBtnText = document.getElementById("launchBtnText");
  const prefHapticsBtn = document.getElementById("prefHapticsBtn");
  const prefHandBtn = document.getElementById("prefHandBtn");

  const sectorBtns = {};
  for (let s = 1; s <= 6; s++) {
    sectorBtns[s] = {
      btn: document.getElementById(`sectorBtn${s}`),
      status: document.getElementById(`sectorStatus${s}`),
      medals: document.getElementById(`sectorMedals${s}`),
    };
  }
  const sectorBtnEndless = document.getElementById("sectorBtnEndless");
  const endlessBestTag = document.getElementById("endlessBestTag");

  const selectSirenaBtn = document.getElementById("selectSirenaBtn");
  const selectTitanBtn = document.getElementById("selectTitanBtn");
  const selectEnterpriseBtn = document.getElementById("selectEnterpriseBtn");
  const sirenaState = document.getElementById("sirenaState");
  const titanState = document.getElementById("titanState");
  const enterpriseState = document.getElementById("enterpriseState");

  const upgradeUI = {
    phasers: {
      lvl: document.getElementById("lvlPhasers"),
      desc: document.getElementById("descPhasers"),
      pips: document.getElementById("pipsPhasers"),
      btn: document.getElementById("buyPhasers"),
      cost: document.getElementById("costPhasers"),
    },
    shields: {
      lvl: document.getElementById("lvlShields"),
      desc: document.getElementById("descShields"),
      pips: document.getElementById("pipsShields"),
      btn: document.getElementById("buyShields"),
      cost: document.getElementById("costShields"),
    },
    magnet: {
      lvl: document.getElementById("lvlMagnet"),
      desc: document.getElementById("descMagnet"),
      pips: document.getElementById("pipsMagnet"),
      btn: document.getElementById("buyMagnet"),
      cost: document.getElementById("costMagnet"),
    },
    torpedoes: {
      lvl: document.getElementById("lvlTorpedoes"),
      desc: document.getElementById("descTorpedoes"),
      pips: document.getElementById("pipsTorpedoes"),
      btn: document.getElementById("buyTorpedoes"),
      cost: document.getElementById("costTorpedoes"),
    },
    tactical: {
      lvl: document.getElementById("lvlTactical"),
      desc: document.getElementById("descTactical"),
      pips: document.getElementById("pipsTactical"),
      btn: document.getElementById("buyTactical"),
      cost: document.getElementById("costTactical"),
    },
  };

  // End screen
  const endScreen = document.getElementById("endScreen");
  const endKicker = document.getElementById("endKicker");
  const endTitle = document.getElementById("endTitle");
  const endSubtitle = document.getElementById("endSubtitle");
  const endMedalsRow = document.getElementById("endMedalsRow");
  const medalEls = {
    cleared: document.getElementById("medalCleared"),
    hostiles: document.getElementById("medalHostiles"),
    pods: document.getElementById("medalPods"),
    untouched: document.getElementById("medalUntouched"),
  };
  const finalScore = document.getElementById("finalScore");
  const finalKills = document.getElementById("finalKills");
  const finalCrystals = document.getElementById("finalCrystals");
  const finalPods = document.getElementById("finalPods");
  const endBankedDilithium = document.getElementById("endBankedDilithium");
  const nextSectorBtn = document.getElementById("nextSectorBtn");
  const hangarBtn = document.getElementById("hangarBtn");
  const retryBtn = document.getElementById("retryBtn");

  const LOGICAL_WIDTH = 450;
  let logicalHeight = 800;

  // -------------------------------------------------------------------------
  // 2. PERMANENT SAVE DATA & 5 UPGRADE TRACKS
  // -------------------------------------------------------------------------
  const SAVE_KEY = "la_sirena_save_v1";
  const TITAN_UNLOCK_COST = 45;
  const ENTERPRISE_UNLOCK_COST = 110;
  const MEDAL_BONUS = 8;

  const UPGRADE_TIERS = {
    phasers: {
      maxLevel: 5,
      costs: [12, 24, 40, 65],
      descriptions: [
        "Twin pulse phasers (Standard)",
        "Rapid-cycle twin phasers (+20% power)",
        "Triple spread phaser array",
        "Overcharged triple plasma phasers",
        "Quad heavy Starfleet phaser array",
      ],
      cooldown: [0.095, 0.082, 0.084, 0.075, 0.072],
      damage: [1.0, 1.2, 1.28, 1.48, 1.62],
    },
    shields: {
      maxLevel: 5,
      costs: [10, 22, 36, 55],
      descriptions: [
        "100 base shield integrity",
        "125 base shield integrity",
        "150 base shield integrity",
        "185 base shield integrity",
        "225 base shields + extended deflectors",
      ],
      maxHp: [100, 125, 150, 185, 225],
      invuln: [0.9, 0.98, 1.06, 1.15, 1.28],
    },
    magnet: {
      maxLevel: 5,
      costs: [10, 20, 32, 50],
      descriptions: [
        "130m Dilithium tractor pull",
        "175m Dilithium tractor pull",
        "225m wide tractor field",
        "285m long-range crystal magnet",
        "360m full-sector Dilithium vacuum",
      ],
      radius: [130, 175, 225, 285, 360],
      pullSpeed: [480, 540, 600, 660, 740],
    },
    torpedoes: {
      maxLevel: 5,
      costs: [14, 26, 44, 70],
      descriptions: [
        "3 start torps • standard antimatter yield",
        "4 start torps • +18% blast yield",
        "5 start torps • +35% yield & wider splash",
        "6 start torps • +55% heavy yield",
        "7 start torps • +80% max warhead bay",
      ],
      startCount: [3, 4, 5, 6, 7],
      maxCount: [8, 9, 10, 12, 14],
      yieldMult: [1.0, 1.18, 1.35, 1.55, 1.8],
      splashRadius: [108, 118, 128, 138, 152],
    },
    tactical: {
      maxLevel: 5,
      costs: [14, 26, 42, 68],
      descriptions: [
        "2 charges each • 2.5s slow-mo",
        "2 charges • +15% duration & 3.0s slow-mo",
        "3 charges each • +28% ability duration",
        "3 charges • +42% duration & 4.0s slow-mo",
        "4 charges each • +55% tactical mastery",
      ],
      charges: [2, 2, 3, 3, 4],
      slowMoDur: [2.5, 3.0, 3.4, 4.0, 4.6],
      durMult: [1.0, 1.15, 1.28, 1.42, 1.55],
    },
  };

  function emptyMedals() {
    const m = {};
    for (let s = 1; s <= 6; s++) {
      m[s] = { cleared: false, hostiles: false, pods: false, untouched: false };
    }
    return m;
  }

  function defaultSave() {
    return {
      dilithium: 0,
      bestScore: 0,
      missionsWon: 0,
      unlockedSector: 1,
      selectedSector: 1, // 1..6 or "endless"
      endlessBestWave: 0,
      titanUnlocked: false,
      enterpriseUnlocked: false,
      selectedShip: "la_sirena", // "la_sirena" | "titan_a" | "enterprise_d"
      muted: false,
      musicMuted: false,
      haptics: true,
      leftHanded: false,
      medals: emptyMedals(),
      upgrades: { phasers: 1, shields: 1, magnet: 1, torpedoes: 1, tactical: 1 },
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      const wins = Math.max(0, Number(parsed.missionsWon) || 0);
      const unlocked = clamp(Number(parsed.unlockedSector) || (wins >= 1 ? 2 : 1), 1, 6);
      const titanUnlocked = Boolean(parsed.titanUnlocked);
      const enterpriseUnlocked = Boolean(parsed.enterpriseUnlocked);
      let selShip = "la_sirena";
      if (enterpriseUnlocked && parsed.selectedShip === "enterprise_d") selShip = "enterprise_d";
      else if (titanUnlocked && parsed.selectedShip === "titan_a") selShip = "titan_a";

      const selSec =
        parsed.selectedSector === "endless"
          ? "endless"
          : clamp(Number(parsed.selectedSector) || 1, 1, unlocked);

      const medals = emptyMedals();
      if (parsed.medals && typeof parsed.medals === "object") {
        for (let s = 1; s <= 6; s++) {
          const pm = parsed.medals[s];
          if (pm) {
            medals[s] = {
              cleared: Boolean(pm.cleared),
              hostiles: Boolean(pm.hostiles),
              pods: Boolean(pm.pods),
              untouched: Boolean(pm.untouched),
            };
          }
        }
      }

      return {
        dilithium: Math.max(0, Number(parsed.dilithium) || 0),
        bestScore: Math.max(0, Number(parsed.bestScore) || 0),
        missionsWon: wins,
        unlockedSector: unlocked,
        selectedSector: selSec,
        endlessBestWave: Math.max(0, Number(parsed.endlessBestWave) || 0),
        titanUnlocked,
        enterpriseUnlocked,
        selectedShip: selShip,
        muted: Boolean(parsed.muted),
        musicMuted: Boolean(parsed.musicMuted),
        haptics: parsed.haptics !== undefined ? Boolean(parsed.haptics) : true,
        leftHanded: Boolean(parsed.leftHanded),
        medals,
        upgrades: {
          phasers: clamp(Number(parsed.upgrades?.phasers) || 1, 1, 5),
          shields: clamp(Number(parsed.upgrades?.shields) || 1, 1, 5),
          magnet: clamp(Number(parsed.upgrades?.magnet) || 1, 1, 5),
          torpedoes: clamp(Number(parsed.upgrades?.torpedoes) || 1, 1, 5),
          tactical: clamp(Number(parsed.upgrades?.tactical) || 1, 1, 5),
        },
      };
    } catch (_) {
      return defaultSave();
    }
  }

  let saveData = loadSave();

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (_) {}
  }

  function haptic(pattern) {
    if (!saveData.haptics) return;
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) {}
  }

  // Audio & preference UI sync
  SFX.setMuted(saveData.muted);
  SFX.setMusicMuted(saveData.musicMuted);

  function syncSettingsUI() {
    muteLabel.textContent = saveData.muted ? "SFX OFF" : "SFX";
    muteBtn.classList.toggle("muted", saveData.muted);

    musicLabel.textContent = saveData.musicMuted ? "MUS OFF" : "MUS";
    musicBtn.classList.toggle("muted", saveData.musicMuted);

    gameShell.classList.toggle("left-handed", saveData.leftHanded);

    pauseSfxBtn.textContent = `SFX: ${saveData.muted ? "OFF" : "ON"}`;
    pauseSfxBtn.classList.toggle("off", saveData.muted);

    pauseMusicBtn.textContent = `MUSIC: ${saveData.musicMuted ? "OFF" : "ON"}`;
    pauseMusicBtn.classList.toggle("off", saveData.musicMuted);

    pauseHapticsBtn.textContent = `HAPTICS: ${saveData.haptics ? "ON" : "OFF"}`;
    pauseHapticsBtn.classList.toggle("off", !saveData.haptics);

    pauseHandBtn.textContent = `HUD: ${saveData.leftHanded ? "LEFT" : "RIGHT"}`;
    pauseHandBtn.classList.toggle("off", false);

    prefHapticsBtn.textContent = `HAPTICS: ${saveData.haptics ? "ON" : "OFF"}`;
    prefHapticsBtn.classList.toggle("active", saveData.haptics);

    prefHandBtn.textContent = `HUD: ${saveData.leftHanded ? "LEFT-HAND" : "RIGHT-HAND"}`;
    prefHandBtn.classList.toggle("active", saveData.leftHanded);
  }
  syncSettingsUI();

  function toggleSfx() {
    SFX.unlockAudio();
    saveData.muted = !saveData.muted;
    SFX.setMuted(saveData.muted);
    persistSave();
    syncSettingsUI();
    if (!saveData.muted) SFX.lcarsBeep(880);
  }

  function toggleMusic() {
    SFX.unlockAudio();
    saveData.musicMuted = !saveData.musicMuted;
    SFX.setMusicMuted(saveData.musicMuted);
    persistSave();
    syncSettingsUI();
    if (!saveData.muted) SFX.lcarsBeep(760);
  }

  function toggleHaptics() {
    saveData.haptics = !saveData.haptics;
    persistSave();
    syncSettingsUI();
    if (saveData.haptics) haptic(18);
    SFX.lcarsBeep(820);
  }

  function toggleLeftHanded() {
    saveData.leftHanded = !saveData.leftHanded;
    persistSave();
    syncSettingsUI();
    SFX.lcarsBeep(840);
  }

  [muteBtn, musicBtn, pauseBtn].forEach((b) =>
    b.addEventListener("pointerdown", (e) => e.stopPropagation())
  );
  muteBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleSfx(); });
  musicBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleMusic(); });
  pauseBtn.addEventListener("click", (e) => { e.stopPropagation(); togglePause(); });

  pauseSfxBtn.addEventListener("click", toggleSfx);
  pauseMusicBtn.addEventListener("click", toggleMusic);
  pauseHapticsBtn.addEventListener("click", toggleHaptics);
  pauseHandBtn.addEventListener("click", toggleLeftHanded);
  prefHapticsBtn.addEventListener("click", toggleHaptics);
  prefHandBtn.addEventListener("click", toggleLeftHanded);

  // Unlock Web Audio on first user interaction anywhere
  window.addEventListener("pointerdown", () => SFX.unlockAudio(), { once: true });
  window.addEventListener("keydown", () => SFX.unlockAudio(), { once: true });

  // -------------------------------------------------------------------------
  // 3. SIX ~90-SECOND CAMPAIGN SECTORS + CREW COMMS + ENDLESS GENERATOR
  //    Each sector has 6 waves (~10s each = ~62s) + Red Alert (2.7s) + Boss (~24s) = ~90s!
  // -------------------------------------------------------------------------
  function makeWave(sectorId, idx, title, events, comm = null) {
    return {
      kicker: `SECTOR 0${sectorId} // WAVE ${idx} OF 6`,
      title,
      events: events.slice().sort((a, b) => a.time - b.time),
      comm,
    };
  }

  const SECTORS = {
    1: {
      id: 1,
      shortName: "DEEP SPACE",
      summary: "DEEP SPACE • BOSS: THE SHRIKE (~90s)",
      bossName: "THE SHRIKE // PORTAL WARSHIP",
      alertText: "MASSIVE WARSHIP APPROACHING — THE SHRIKE",
      bossType: "shrike",
      victoryBonus: 14,
      bgStops: ["#02040a", "#060c1a", "#02040c"],
      nebulaPalette: [
        "rgba(32, 54, 128, 0.24)",
        "rgba(16, 86, 112, 0.18)",
        "rgba(128, 28, 52, 0.17)",
        "rgba(42, 34, 110, 0.20)",
      ],
      startComm: { tag: "PICARD", speaker: "ADMIRAL PICARD", text: "Romulan pickets ahead. Hold formation and clear the lane.", tone: "fed" },
      bossComm: { tag: "VADIC", speaker: "CAPTAIN VADIC // THE SHRIKE", text: "Going somewhere, Admiral? Let's test your hull!", tone: "hostile" },
      phase2Comm: { tag: "SEVEN", speaker: "SEVEN OF NINE // TACTICAL", text: "Warning! The Shrike is charging a subspace portal weapon!", tone: "fed" },
      waves: [
        makeWave(1, 1, "ROMULAN SCOUT PATROL", [
          { time: 0.5, kind: "scout", x: 105, pattern: "sine", amp: 60, freq: 2.0 },
          { time: 1.2, kind: "scout", x: 225, pattern: "sine", amp: -60, freq: 2.0 },
          { time: 1.9, kind: "scout", x: 345, pattern: "sine", amp: 60, freq: 2.0 },
          { time: 3.0, kind: "pod", x: 225 },
          { time: 3.8, kind: "scout", x: 90, pattern: "v_swoop", targetX: 170 },
          { time: 4.5, kind: "scout", x: 360, pattern: "v_swoop", targetX: 280 },
          { time: 5.5, kind: "scout", x: 150, pattern: "sine", amp: 70, freq: 2.2 },
          { time: 6.3, kind: "scout", x: 300, pattern: "sine", amp: -70, freq: 2.2 },
          { time: 7.4, kind: "scout", x: 225, pattern: "sine", amp: 95, freq: 2.4 },
        ]),
        makeWave(1, 2, "SYNDICATE RAIDER AMBUSH", [
          { time: 0.6, kind: "raider", x: 120, hoverY: 170, strafeAmp: 55 },
          { time: 1.2, kind: "raider", x: 330, hoverY: 170, strafeAmp: -55 },
          { time: 2.6, kind: "scout", x: 70, pattern: "cross", vx: 78 },
          { time: 3.3, kind: "scout", x: 380, pattern: "cross", vx: -78 },
          { time: 4.5, kind: "scout", x: 185, pattern: "v_swoop", targetX: 120 },
          { time: 5.0, kind: "scout", x: 265, pattern: "v_swoop", targetX: 330 },
          { time: 6.2, kind: "raider", x: 225, hoverY: 160, strafeAmp: 85 },
          { time: 7.6, kind: "scout", x: 110, pattern: "sine", amp: 60, freq: 2.3 },
          { time: 8.2, kind: "scout", x: 340, pattern: "sine", amp: -60, freq: 2.3 },
        ]),
        makeWave(1, 3, "FLANKING INTERCEPTORS", [
          { time: 0.5, kind: "scout", x: 80, pattern: "cross", vx: 82 },
          { time: 1.0, kind: "scout", x: 370, pattern: "cross", vx: -82 },
          { time: 1.8, kind: "raider", x: 225, hoverY: 165, strafeAmp: 95 },
          { time: 2.8, kind: "pod", x: 135 },
          { time: 3.4, kind: "scout", x: 120, pattern: "sine", amp: 65, freq: 2.4 },
          { time: 4.1, kind: "scout", x: 225, pattern: "sine", amp: -75, freq: 2.1 },
          { time: 4.8, kind: "scout", x: 330, pattern: "sine", amp: 65, freq: 2.4 },
          { time: 6.0, kind: "raider", x: 120, hoverY: 190, strafeAmp: 48 },
          { time: 6.5, kind: "raider", x: 330, hoverY: 190, strafeAmp: -48 },
          { time: 8.0, kind: "scout", x: 225, pattern: "v_swoop", targetX: 225 },
        ], { tag: "RIOS", speaker: "CAPTAIN RIOS // HELM", text: "Multiple Fenris raiders closing fast—keep those phasers hot!", tone: "fed" }),
        makeWave(1, 4, "DISTRESSED CONVOY LANE", [
          { time: 0.6, kind: "raider", x: 145, hoverY: 160, strafeAmp: 55 },
          { time: 0.9, kind: "raider", x: 305, hoverY: 160, strafeAmp: -55 },
          { time: 2.2, kind: "pod", x: 310 },
          { time: 2.8, kind: "scout", x: 95, pattern: "v_swoop", targetX: 160 },
          { time: 3.4, kind: "scout", x: 355, pattern: "v_swoop", targetX: 290 },
          { time: 4.4, kind: "scout", x: 225, pattern: "sine", amp: 100, freq: 2.5 },
          { time: 5.4, kind: "scout", x: 110, pattern: "cross", vx: 70 },
          { time: 6.0, kind: "scout", x: 340, pattern: "cross", vx: -70 },
          { time: 7.0, kind: "raider", x: 225, hoverY: 185, strafeAmp: 90 },
          { time: 8.4, kind: "scout", x: 160, pattern: "sine", amp: 55, freq: 2.3 },
        ]),
        makeWave(1, 5, "RAIDER VANGUARD", [
          { time: 0.5, kind: "raider", x: 110, hoverY: 175, strafeAmp: 50 },
          { time: 1.0, kind: "raider", x: 225, hoverY: 150, strafeAmp: 75 },
          { time: 1.5, kind: "raider", x: 340, hoverY: 175, strafeAmp: -50 },
          { time: 3.2, kind: "scout", x: 85, pattern: "sine", amp: 60, freq: 2.4 },
          { time: 3.8, kind: "scout", x: 365, pattern: "sine", amp: -60, freq: 2.4 },
          { time: 4.8, kind: "pod", x: 225 },
          { time: 5.8, kind: "scout", x: 145, pattern: "v_swoop", targetX: 225 },
          { time: 6.4, kind: "scout", x: 305, pattern: "v_swoop", targetX: 225 },
          { time: 7.6, kind: "raider", x: 165, hoverY: 185, strafeAmp: 60 },
          { time: 8.2, kind: "raider", x: 285, hoverY: 185, strafeAmp: -60 },
        ]),
        makeWave(1, 6, "OUTER PERIMETER BREACH", [
          { time: 0.5, kind: "scout", x: 90, pattern: "cross", vx: 85 },
          { time: 0.9, kind: "scout", x: 360, pattern: "cross", vx: -85 },
          { time: 1.6, kind: "raider", x: 115, hoverY: 165, strafeAmp: 52 },
          { time: 1.6, kind: "raider", x: 335, hoverY: 165, strafeAmp: -52 },
          { time: 3.2, kind: "scout", x: 115, pattern: "sine", amp: 65, freq: 2.5 },
          { time: 3.8, kind: "scout", x: 225, pattern: "sine", amp: -85, freq: 2.3 },
          { time: 4.4, kind: "scout", x: 335, pattern: "sine", amp: 65, freq: 2.5 },
          { time: 5.8, kind: "raider", x: 225, hoverY: 180, strafeAmp: 95 },
          { time: 7.0, kind: "scout", x: 100, pattern: "v_swoop", targetX: 200 },
          { time: 7.6, kind: "scout", x: 350, pattern: "v_swoop", targetX: 250 },
        ]),
      ],
    },

    2: {
      id: 2,
      shortName: "RYTON NEBULA",
      summary: "RYTON NEBULA • ASTEROIDS • BOSS: BORG SPHERE (~90s)",
      bossName: "BORG SPHERE // CUTTING BEAM",
      alertText: "BORG SIGNATURE DETECTED — BORG SPHERE",
      bossType: "borg_sphere",
      victoryBonus: 20,
      bgStops: ["#070516", "#160d24", "#0c0714"],
      nebulaPalette: [
        "rgba(66, 48, 168, 0.30)",
        "rgba(218, 118, 38, 0.25)",
        "rgba(42, 32, 128, 0.28)",
        "rgba(243, 156, 115, 0.20)",
      ],
      startComm: { tag: "SHAW", speaker: "CAPTAIN SHAW // TITAN-A", text: "Entering Ryton Nebula. Watch the asteroids—and cloaked warbirds.", tone: "fed" },
      bossComm: { tag: "BORG", speaker: "BORG COLLECTIVE", text: "Your vessel will be adapted to service us. Resistance is futile.", tone: "borg" },
      phase2Comm: { tag: "SEVEN", speaker: "SEVEN OF NINE // TACTICAL", text: "Cutting beam charging on the Sphere! Evade the green targeting vector!", tone: "fed" },
      waves: [
        makeWave(2, 1, "RYTON ASTEROID DRIFT", [
          { time: 0.5, kind: "asteroid", x: 110, vx: 12, vy: 82 },
          { time: 1.2, kind: "cloaker", x: 225, pattern: "sine", amp: 85, freq: 1.9 },
          { time: 1.9, kind: "asteroid", x: 345, vx: -14, vy: 88 },
          { time: 2.7, kind: "cloaker", x: 120, pattern: "v_swoop", targetX: 165 },
          { time: 3.4, kind: "cloaker", x: 330, pattern: "v_swoop", targetX: 285 },
          { time: 4.2, kind: "pod", x: 225 },
          { time: 5.0, kind: "asteroid", x: 190, vx: 16, vy: 90 },
          { time: 6.0, kind: "cloaker", x: 115, pattern: "sine", amp: 65, freq: 2.1 },
          { time: 6.8, kind: "cloaker", x: 335, pattern: "sine", amp: -65, freq: 2.1 },
          { time: 7.8, kind: "asteroid", x: 300, vx: -12, vy: 84 },
        ]),
        makeWave(2, 2, "CLOAKED WARBIRD AMBUSH", [
          { time: 0.6, kind: "cloaker", x: 100, pattern: "sine", amp: 70, freq: 2.2 },
          { time: 1.1, kind: "cloaker", x: 350, pattern: "sine", amp: -70, freq: 2.2 },
          { time: 1.8, kind: "asteroid", x: 225, vx: -8, vy: 86 },
          { time: 2.6, kind: "raider", x: 130, hoverY: 175, strafeAmp: 55 },
          { time: 3.1, kind: "raider", x: 320, hoverY: 175, strafeAmp: -55 },
          { time: 4.4, kind: "asteroid", x: 95, vx: 18, vy: 88 },
          { time: 5.2, kind: "cloaker", x: 225, pattern: "sine", amp: 95, freq: 2.4 },
          { time: 6.4, kind: "asteroid", x: 355, vx: -18, vy: 92 },
          { time: 7.2, kind: "cloaker", x: 135, pattern: "cross", vx: 68 },
          { time: 7.8, kind: "cloaker", x: 315, pattern: "cross", vx: -68 },
        ]),
        makeWave(2, 3, "DEBRIS CORRIDOR", [
          { time: 0.5, kind: "asteroid", x: 95, vx: 8, vy: 88 },
          { time: 0.9, kind: "asteroid", x: 225, vx: 0, vy: 82 },
          { time: 1.3, kind: "asteroid", x: 355, vx: -8, vy: 88 },
          { time: 2.4, kind: "pod", x: 155 },
          { time: 3.0, kind: "cloaker", x: 120, pattern: "v_swoop", targetX: 200 },
          { time: 3.6, kind: "cloaker", x: 330, pattern: "v_swoop", targetX: 250 },
          { time: 4.8, kind: "raider", x: 225, hoverY: 165, strafeAmp: 90 },
          { time: 5.8, kind: "asteroid", x: 145, vx: 15, vy: 92 },
          { time: 6.4, kind: "asteroid", x: 305, vx: -15, vy: 92 },
          { time: 7.6, kind: "cloaker", x: 225, pattern: "sine", amp: 85, freq: 2.4 },
        ], { tag: "PICARD", speaker: "ADMIRAL PICARD", text: "Watch for splitting rock fragments when blasting large asteroids!", tone: "fed" }),
        makeWave(2, 4, "TAL SHIAR PHANTOMS", [
          { time: 0.5, kind: "cloaker", x: 90, pattern: "sine", amp: 60, freq: 2.3 },
          { time: 1.0, kind: "cloaker", x: 225, pattern: "sine", amp: -70, freq: 2.3 },
          { time: 1.5, kind: "cloaker", x: 360, pattern: "sine", amp: 60, freq: 2.3 },
          { time: 2.6, kind: "pod", x: 305 },
          { time: 3.3, kind: "raider", x: 115, hoverY: 180, strafeAmp: 50 },
          { time: 3.8, kind: "raider", x: 335, hoverY: 180, strafeAmp: -50 },
          { time: 5.0, kind: "asteroid", x: 225, vx: 10, vy: 94 },
          { time: 5.8, kind: "cloaker", x: 105, pattern: "cross", vx: 72 },
          { time: 6.4, kind: "cloaker", x: 345, pattern: "cross", vx: -72 },
          { time: 7.8, kind: "asteroid", x: 150, vx: -10, vy: 88 },
        ]),
        makeWave(2, 5, "GRAVITY WELL CROSSFIRE", [
          { time: 0.5, kind: "asteroid", x: 130, vx: 12, vy: 90 },
          { time: 0.9, kind: "asteroid", x: 320, vx: -12, vy: 90 },
          { time: 1.6, kind: "raider", x: 110, hoverY: 170, strafeAmp: 55 },
          { time: 2.0, kind: "raider", x: 225, hoverY: 150, strafeAmp: 70 },
          { time: 2.4, kind: "raider", x: 340, hoverY: 170, strafeAmp: -55 },
          { time: 4.0, kind: "pod", x: 225 },
          { time: 4.8, kind: "cloaker", x: 120, pattern: "sine", amp: 70, freq: 2.4 },
          { time: 5.5, kind: "cloaker", x: 330, pattern: "sine", amp: -70, freq: 2.4 },
          { time: 6.6, kind: "asteroid", x: 200, vx: 14, vy: 96 },
          { time: 7.6, kind: "cloaker", x: 225, pattern: "v_swoop", targetX: 225 },
        ]),
        makeWave(2, 6, "NEBULA GAUNTLET", [
          { time: 0.5, kind: "asteroid", x: 125, vx: 10, vy: 88 },
          { time: 0.9, kind: "asteroid", x: 325, vx: -10, vy: 88 },
          { time: 1.5, kind: "cloaker", x: 135, pattern: "cross", vx: 68 },
          { time: 1.9, kind: "cloaker", x: 315, pattern: "cross", vx: -68 },
          { time: 3.0, kind: "raider", x: 140, hoverY: 170, strafeAmp: 60 },
          { time: 3.4, kind: "raider", x: 310, hoverY: 170, strafeAmp: -60 },
          { time: 4.8, kind: "cloaker", x: 100, pattern: "sine", amp: 65, freq: 2.5 },
          { time: 5.3, kind: "cloaker", x: 350, pattern: "sine", amp: -65, freq: 2.5 },
          { time: 6.4, kind: "asteroid", x: 225, vx: 0, vy: 96 },
          { time: 7.5, kind: "raider", x: 225, hoverY: 165, strafeAmp: 90 },
        ]),
      ],
    },

    3: {
      id: 3,
      shortName: "BORG CUBE",
      summary: "BORG CUBE APPROACH • BOSS: TACTICAL CUBE (~90s)",
      bossName: "BORG TACTICAL CUBE",
      alertText: "RESISTANCE IS FUTILE — BORG TACTICAL CUBE",
      bossType: "borg_cube",
      victoryBonus: 26,
      bgStops: ["#010804", "#04160b", "#010603"],
      nebulaPalette: [
        "rgba(24, 152, 74, 0.25)",
        "rgba(12, 108, 62, 0.22)",
        "rgba(42, 198, 105, 0.16)",
        "rgba(18, 92, 58, 0.24)",
      ],
      startComm: { tag: "SEVEN", speaker: "SEVEN OF NINE", text: "Borg subspace grid detected. Target their interceptors before they lock on.", tone: "fed" },
      bossComm: { tag: "BORG", speaker: "BORG TACTICAL CUBE", text: "We are the Borg. Lower your shields and surrender your ship.", tone: "borg" },
      phase2Comm: { tag: "DATA", speaker: "COMMANDER DATA", text: "Cube shielding compromised! Drone escorts and cutting beams inbound!", tone: "fed" },
      waves: [
        makeWave(3, 1, "BORG INTERCEPTOR VANGUARD", [
          { time: 0.6, kind: "borg", x: 120, hoverY: 170, strafeAmp: 50 },
          { time: 1.2, kind: "borg", x: 330, hoverY: 170, strafeAmp: -50 },
          { time: 2.5, kind: "cloaker", x: 225, pattern: "sine", amp: 90, freq: 2.3 },
          { time: 3.4, kind: "pod", x: 225 },
          { time: 4.3, kind: "borg", x: 225, hoverY: 155, strafeAmp: 85 },
          { time: 5.5, kind: "scout", x: 95, pattern: "cross", vx: 80 },
          { time: 6.1, kind: "scout", x: 355, pattern: "cross", vx: -80 },
          { time: 7.4, kind: "cloaker", x: 145, pattern: "v_swoop", targetX: 200 },
          { time: 8.0, kind: "cloaker", x: 305, pattern: "v_swoop", targetX: 250 },
        ]),
        makeWave(3, 2, "ASSIMILATION SWARM", [
          { time: 0.5, kind: "borg", x: 110, hoverY: 185, strafeAmp: 45 },
          { time: 1.0, kind: "borg", x: 225, hoverY: 155, strafeAmp: 70 },
          { time: 1.5, kind: "borg", x: 340, hoverY: 185, strafeAmp: -45 },
          { time: 3.2, kind: "cloaker", x: 100, pattern: "sine", amp: 70, freq: 2.4 },
          { time: 3.8, kind: "cloaker", x: 350, pattern: "sine", amp: -70, freq: 2.4 },
          { time: 5.0, kind: "raider", x: 225, hoverY: 175, strafeAmp: 95 },
          { time: 6.2, kind: "borg", x: 140, hoverY: 165, strafeAmp: 55 },
          { time: 6.8, kind: "borg", x: 310, hoverY: 165, strafeAmp: -55 },
          { time: 8.2, kind: "scout", x: 225, pattern: "sine", amp: 105, freq: 2.6 },
        ]),
        makeWave(3, 3, "TRANSPORTER INTERCEPT", [
          { time: 0.6, kind: "cloaker", x: 115, pattern: "cross", vx: 72 },
          { time: 1.0, kind: "cloaker", x: 335, pattern: "cross", vx: -72 },
          { time: 2.0, kind: "pod", x: 145 },
          { time: 2.6, kind: "borg", x: 120, hoverY: 160, strafeAmp: 55 },
          { time: 3.1, kind: "borg", x: 330, hoverY: 160, strafeAmp: -55 },
          { time: 4.5, kind: "raider", x: 225, hoverY: 185, strafeAmp: 85 },
          { time: 5.8, kind: "cloaker", x: 95, pattern: "sine", amp: 65, freq: 2.4 },
          { time: 6.4, kind: "cloaker", x: 355, pattern: "sine", amp: -65, freq: 2.4 },
          { time: 7.6, kind: "borg", x: 225, hoverY: 160, strafeAmp: 90 },
        ], { tag: "PICARD", speaker: "ADMIRAL PICARD", text: "Destroy the Cube's four corner shield generators first when we reach it!", tone: "fed" }),
        makeWave(3, 4, "SUBSPACE INTERDICTION", [
          { time: 0.5, kind: "borg", x: 135, hoverY: 175, strafeAmp: 50 },
          { time: 0.9, kind: "borg", x: 315, hoverY: 175, strafeAmp: -50 },
          { time: 2.1, kind: "pod", x: 305 },
          { time: 2.8, kind: "scout", x: 85, pattern: "v_swoop", targetX: 180 },
          { time: 3.3, kind: "scout", x: 365, pattern: "v_swoop", targetX: 270 },
          { time: 4.4, kind: "borg", x: 105, hoverY: 160, strafeAmp: 48 },
          { time: 4.8, kind: "borg", x: 225, hoverY: 148, strafeAmp: 65 },
          { time: 5.2, kind: "borg", x: 345, hoverY: 160, strafeAmp: -48 },
          { time: 7.2, kind: "cloaker", x: 225, pattern: "sine", amp: 95, freq: 2.5 },
        ]),
        makeWave(3, 5, "UNIMATRIX ESCORTS", [
          { time: 0.6, kind: "raider", x: 115, hoverY: 165, strafeAmp: 55 },
          { time: 1.0, kind: "raider", x: 335, hoverY: 165, strafeAmp: -55 },
          { time: 2.2, kind: "borg", x: 225, hoverY: 190, strafeAmp: 95 },
          { time: 3.2, kind: "pod", x: 225 },
          { time: 4.0, kind: "cloaker", x: 110, pattern: "v_swoop", targetX: 160 },
          { time: 4.5, kind: "cloaker", x: 340, pattern: "v_swoop", targetX: 290 },
          { time: 5.6, kind: "borg", x: 120, hoverY: 165, strafeAmp: 52 },
          { time: 6.1, kind: "borg", x: 330, hoverY: 165, strafeAmp: -52 },
          { time: 7.6, kind: "raider", x: 225, hoverY: 155, strafeAmp: 85 },
        ]),
        makeWave(3, 6, "CUBE DEFENSIVE PERIMETER", [
          { time: 0.5, kind: "borg", x: 120, hoverY: 165, strafeAmp: 55 },
          { time: 0.8, kind: "borg", x: 330, hoverY: 165, strafeAmp: -55 },
          { time: 2.0, kind: "cloaker", x: 145, pattern: "v_swoop", targetX: 110 },
          { time: 2.2, kind: "cloaker", x: 305, pattern: "v_swoop", targetX: 340 },
          { time: 3.5, kind: "borg", x: 225, hoverY: 150, strafeAmp: 80 },
          { time: 4.8, kind: "borg", x: 110, hoverY: 195, strafeAmp: 58 },
          { time: 5.2, kind: "borg", x: 340, hoverY: 195, strafeAmp: -58 },
          { time: 6.8, kind: "raider", x: 225, hoverY: 170, strafeAmp: 90 },
          { time: 7.8, kind: "cloaker", x: 120, pattern: "cross", vx: 75 },
          { time: 8.2, kind: "cloaker", x: 330, pattern: "cross", vx: -75 },
        ]),
      ],
    },

    // =========================================================================
    // NEW SECTOR 04 — PICARD SEASON 2 STARFLEET ARMADA (Reliant, Inquiry, Stargazer)
    // =========================================================================
    4: {
      id: 4,
      shortName: "STARGAZER",
      summary: "PICARD S2 ARMADA • RELIANT & INQUIRY • BOSS: STARGAZER (~90s)",
      bossName: "USS STARGAZER // NCC-82893",
      alertText: "HIJACKED FLAGSHIP DETECTED — USS STARGAZER",
      bossType: "stargazer",
      victoryBonus: 32,
      bgStops: ["#030714", "#0a152c", "#040814"],
      nebulaPalette: [
        "rgba(52, 118, 224, 0.25)",
        "rgba(24, 152, 128, 0.20)",
        "rgba(215, 148, 64, 0.16)",
        "rgba(38, 72, 168, 0.24)",
      ],
      startComm: { tag: "PICARD", speaker: "ADMIRAL PICARD // S2 ARMADA", text: "The Borg Queen has hijacked the Starfleet armada! Disable their shields!", tone: "fed" },
      bossComm: { tag: "QUEEN", speaker: "BORG QUEEN // USS STARGAZER", text: "Four nacelles. Full Starfleet firepower. Look up, Jean-Luc.", tone: "borg" },
      phase2Comm: { tag: "RIOS", speaker: "CAPTAIN RIOS // TACTICAL", text: "Stargazer is syncing all four nacelles—watch the sweeping saucer phaser!", tone: "fed" },
      waves: [
        makeWave(4, 1, "RELIANT FRIGATE PICKET", [
          { time: 0.5, kind: "reliant", x: 115, pattern: "sine", amp: 65, freq: 2.0 },
          { time: 1.2, kind: "reliant", x: 225, pattern: "sine", amp: -65, freq: 2.0 },
          { time: 1.9, kind: "reliant", x: 335, pattern: "sine", amp: 65, freq: 2.0 },
          { time: 3.1, kind: "pod", x: 225 },
          { time: 3.8, kind: "reliant", x: 95, pattern: "v_swoop", targetX: 175 },
          { time: 4.5, kind: "reliant", x: 355, pattern: "v_swoop", targetX: 275 },
          { time: 5.6, kind: "inquiry", x: 225, hoverY: 168, strafeAmp: 80 },
          { time: 7.0, kind: "reliant", x: 130, pattern: "cross", vx: 75 },
          { time: 7.6, kind: "reliant", x: 320, pattern: "cross", vx: -75 },
        ]),
        makeWave(4, 2, "INQUIRY CRUISER WALL", [
          { time: 0.6, kind: "inquiry", x: 120, hoverY: 172, strafeAmp: 50 },
          { time: 1.1, kind: "inquiry", x: 330, hoverY: 172, strafeAmp: -50 },
          { time: 2.4, kind: "reliant", x: 85, pattern: "sine", amp: 60, freq: 2.2 },
          { time: 3.1, kind: "reliant", x: 365, pattern: "sine", amp: -60, freq: 2.2 },
          { time: 4.4, kind: "inquiry", x: 225, hoverY: 155, strafeAmp: 85 },
          { time: 5.8, kind: "reliant", x: 145, pattern: "v_swoop", targetX: 210 },
          { time: 6.4, kind: "reliant", x: 305, pattern: "v_swoop", targetX: 240 },
          { time: 7.6, kind: "borg", x: 140, hoverY: 190, strafeAmp: 55 },
          { time: 8.1, kind: "borg", x: 310, hoverY: 190, strafeAmp: -55 },
        ]),
        makeWave(4, 3, "FLEET SYNC OVERRIDE", [
          { time: 0.5, kind: "reliant", x: 100, pattern: "cross", vx: 82 },
          { time: 0.9, kind: "reliant", x: 350, pattern: "cross", vx: -82 },
          { time: 1.8, kind: "inquiry", x: 135, hoverY: 165, strafeAmp: 55 },
          { time: 2.3, kind: "inquiry", x: 315, hoverY: 165, strafeAmp: -55 },
          { time: 3.2, kind: "pod", x: 145 },
          { time: 4.0, kind: "reliant", x: 225, pattern: "sine", amp: 95, freq: 2.4 },
          { time: 5.2, kind: "borg", x: 225, hoverY: 185, strafeAmp: 90 },
          { time: 6.4, kind: "reliant", x: 110, pattern: "sine", amp: 60, freq: 2.3 },
          { time: 7.0, kind: "reliant", x: 340, pattern: "sine", amp: -60, freq: 2.3 },
          { time: 8.0, kind: "inquiry", x: 225, hoverY: 160, strafeAmp: 75 },
        ], { tag: "SEVEN", speaker: "SEVEN OF NINE", text: "Inquiry-class battlecruisers carry heavy phaser arrays—use slow-mo to weave!", tone: "fed" }),
        makeWave(4, 4, "BORG-STARFLEET PINCER", [
          { time: 0.6, kind: "inquiry", x: 110, hoverY: 175, strafeAmp: 45 },
          { time: 1.0, kind: "borg", x: 225, hoverY: 152, strafeAmp: 70 },
          { time: 1.4, kind: "inquiry", x: 340, hoverY: 175, strafeAmp: -45 },
          { time: 2.8, kind: "pod", x: 305 },
          { time: 3.6, kind: "reliant", x: 95, pattern: "v_swoop", targetX: 165 },
          { time: 4.2, kind: "reliant", x: 355, pattern: "v_swoop", targetX: 285 },
          { time: 5.4, kind: "reliant", x: 225, pattern: "sine", amp: 90, freq: 2.5 },
          { time: 6.6, kind: "inquiry", x: 150, hoverY: 185, strafeAmp: 60 },
          { time: 7.2, kind: "inquiry", x: 300, hoverY: 185, strafeAmp: -60 },
        ]),
        makeWave(4, 5, "SAGAN TASK FORCE", [
          { time: 0.5, kind: "reliant", x: 90, pattern: "sine", amp: 55, freq: 2.3 },
          { time: 1.0, kind: "reliant", x: 225, pattern: "sine", amp: -75, freq: 2.2 },
          { time: 1.5, kind: "reliant", x: 360, pattern: "sine", amp: 55, freq: 2.3 },
          { time: 2.8, kind: "inquiry", x: 125, hoverY: 165, strafeAmp: 55 },
          { time: 3.3, kind: "inquiry", x: 325, hoverY: 165, strafeAmp: -55 },
          { time: 4.4, kind: "pod", x: 225 },
          { time: 5.4, kind: "borg", x: 120, hoverY: 192, strafeAmp: 50 },
          { time: 5.9, kind: "borg", x: 330, hoverY: 192, strafeAmp: -50 },
          { time: 7.2, kind: "reliant", x: 140, pattern: "cross", vx: 78 },
          { time: 7.8, kind: "reliant", x: 310, pattern: "cross", vx: -78 },
        ]),
        makeWave(4, 6, "STARGAZER HONOR GUARD", [
          { time: 0.5, kind: "inquiry", x: 115, hoverY: 160, strafeAmp: 50 },
          { time: 0.8, kind: "inquiry", x: 225, hoverY: 185, strafeAmp: 75 },
          { time: 1.1, kind: "inquiry", x: 335, hoverY: 160, strafeAmp: -50 },
          { time: 2.8, kind: "reliant", x: 95, pattern: "v_swoop", targetX: 190 },
          { time: 3.3, kind: "reliant", x: 355, pattern: "v_swoop", targetX: 260 },
          { time: 4.6, kind: "borg", x: 135, hoverY: 170, strafeAmp: 55 },
          { time: 5.1, kind: "borg", x: 315, hoverY: 170, strafeAmp: -55 },
          { time: 6.5, kind: "reliant", x: 115, pattern: "sine", amp: 70, freq: 2.5 },
          { time: 7.1, kind: "reliant", x: 335, pattern: "sine", amp: -70, freq: 2.5 },
          { time: 8.2, kind: "inquiry", x: 225, hoverY: 165, strafeAmp: 90 },
        ]),
      ],
    },

    // =========================================================================
    // NEW SECTOR 05 — SOL STATION / FRONTIER DAY (Assimilated Excelsior-II)
    // =========================================================================
    5: {
      id: 5,
      shortName: "SOL STATION",
      summary: "FRONTIER DAY • FLEET FORMATION • BOSS: EXCELSIOR-II (~90s)",
      bossName: "USS EXCELSIOR-II // NCC-42023",
      alertText: "FLEET FORMATION LOCK — USS EXCELSIOR-II",
      bossType: "excelsior_ii",
      victoryBonus: 40,
      bgStops: ["#020612", "#091830", "#050b18"],
      nebulaPalette: [
        "rgba(77, 166, 255, 0.25)",
        "rgba(243, 156, 115, 0.18)",
        "rgba(42, 92, 198, 0.22)",
        "rgba(72, 255, 141, 0.14)",
      ],
      startComm: { tag: "LA FORGE", speaker: "COMMODORE LA FORGE", text: "Fleet Formation has locked down Sol Station! Break through to Spacedock!", tone: "fed" },
      bossComm: { tag: "QUEEN", speaker: "FLEET FORMATION // EXCELSIOR-II", text: "Starfleet's finest now obeys one voice. Fire all forward batteries!", tone: "borg" },
      phase2Comm: { tag: "SHAW", speaker: "CAPTAIN SHAW // ENGINEERING", text: "Excelsior-II is launching dual phaser sweeps and Reliant escorts—stay moving!", tone: "fed" },
      waves: [
        makeWave(5, 1, "FRONTIER DAY BLOCKADE", [
          { time: 0.5, kind: "reliant", x: 100, pattern: "sine", amp: 65, freq: 2.3 },
          { time: 1.0, kind: "reliant", x: 350, pattern: "sine", amp: -65, freq: 2.3 },
          { time: 1.8, kind: "inquiry", x: 225, hoverY: 165, strafeAmp: 85 },
          { time: 2.9, kind: "pod", x: 165 },
          { time: 3.6, kind: "cloaker", x: 120, pattern: "v_swoop", targetX: 185 },
          { time: 4.2, kind: "cloaker", x: 330, pattern: "v_swoop", targetX: 265 },
          { time: 5.4, kind: "inquiry", x: 125, hoverY: 180, strafeAmp: 50 },
          { time: 6.0, kind: "inquiry", x: 325, hoverY: 180, strafeAmp: -50 },
          { time: 7.5, kind: "reliant", x: 225, pattern: "sine", amp: 95, freq: 2.5 },
        ]),
        makeWave(5, 2, "SYNCHRONIZED CRUISER LINE", [
          { time: 0.5, kind: "inquiry", x: 110, hoverY: 160, strafeAmp: 45 },
          { time: 1.0, kind: "inquiry", x: 225, hoverY: 182, strafeAmp: 65 },
          { time: 1.5, kind: "inquiry", x: 340, hoverY: 160, strafeAmp: -45 },
          { time: 3.1, kind: "reliant", x: 80, pattern: "cross", vx: 86 },
          { time: 3.7, kind: "reliant", x: 370, pattern: "cross", vx: -86 },
          { time: 4.8, kind: "raider", x: 145, hoverY: 170, strafeAmp: 55 },
          { time: 5.3, kind: "raider", x: 305, hoverY: 170, strafeAmp: -55 },
          { time: 6.8, kind: "reliant", x: 120, pattern: "sine", amp: 70, freq: 2.4 },
          { time: 7.4, kind: "reliant", x: 330, pattern: "sine", amp: -70, freq: 2.4 },
        ]),
        makeWave(5, 3, "CHANGELING SABOTAGE WAVE", [
          { time: 0.5, kind: "cloaker", x: 95, pattern: "sine", amp: 65, freq: 2.4 },
          { time: 1.0, kind: "cloaker", x: 225, pattern: "sine", amp: -75, freq: 2.4 },
          { time: 1.5, kind: "cloaker", x: 355, pattern: "sine", amp: 65, freq: 2.4 },
          { time: 2.7, kind: "pod", x: 300 },
          { time: 3.4, kind: "inquiry", x: 130, hoverY: 165, strafeAmp: 55 },
          { time: 3.9, kind: "inquiry", x: 320, hoverY: 165, strafeAmp: -55 },
          { time: 5.2, kind: "borg", x: 225, hoverY: 190, strafeAmp: 90 },
          { time: 6.4, kind: "reliant", x: 105, pattern: "v_swoop", targetX: 190 },
          { time: 7.0, kind: "reliant", x: 345, pattern: "v_swoop", targetX: 260 },
          { time: 8.1, kind: "cloaker", x: 225, pattern: "cross", vx: 70 },
        ], { tag: "PICARD", speaker: "ADMIRAL PICARD", text: "Spacedock shields are holding—clear the fleet blockade!", tone: "fed" }),
        makeWave(5, 4, "SOL ORBITAL GAUNTLET", [
          { time: 0.5, kind: "borg", x: 120, hoverY: 170, strafeAmp: 50 },
          { time: 1.0, kind: "borg", x: 330, hoverY: 170, strafeAmp: -50 },
          { time: 2.0, kind: "reliant", x: 110, pattern: "cross", vx: 82 },
          { time: 2.4, kind: "reliant", x: 340, pattern: "cross", vx: -82 },
          { time: 3.2, kind: "pod", x: 145 },
          { time: 4.0, kind: "inquiry", x: 115, hoverY: 158, strafeAmp: 48 },
          { time: 4.4, kind: "inquiry", x: 225, hoverY: 185, strafeAmp: 70 },
          { time: 4.8, kind: "inquiry", x: 335, hoverY: 158, strafeAmp: -48 },
          { time: 6.8, kind: "cloaker", x: 125, pattern: "sine", amp: 65, freq: 2.5 },
          { time: 7.4, kind: "cloaker", x: 325, pattern: "sine", amp: -65, freq: 2.5 },
        ]),
        makeWave(5, 5, "SPACEDOCK PERIMETER", [
          { time: 0.5, kind: "reliant", x: 90, pattern: "v_swoop", targetX: 165 },
          { time: 0.9, kind: "reliant", x: 225, pattern: "v_swoop", targetX: 225 },
          { time: 1.3, kind: "reliant", x: 360, pattern: "v_swoop", targetX: 285 },
          { time: 2.6, kind: "inquiry", x: 135, hoverY: 175, strafeAmp: 55 },
          { time: 3.1, kind: "inquiry", x: 315, hoverY: 175, strafeAmp: -55 },
          { time: 4.2, kind: "pod", x: 225 },
          { time: 5.0, kind: "borg", x: 115, hoverY: 155, strafeAmp: 50 },
          { time: 5.5, kind: "borg", x: 335, hoverY: 155, strafeAmp: -50 },
          { time: 6.8, kind: "raider", x: 225, hoverY: 185, strafeAmp: 95 },
          { time: 7.8, kind: "reliant", x: 130, pattern: "sine", amp: 65, freq: 2.5 },
          { time: 8.2, kind: "reliant", x: 320, pattern: "sine", amp: -65, freq: 2.5 },
        ]),
        makeWave(5, 6, "FLAGSHIP ESCORT SQUADRON", [
          { time: 0.5, kind: "inquiry", x: 110, hoverY: 165, strafeAmp: 52 },
          { time: 0.8, kind: "inquiry", x: 340, hoverY: 165, strafeAmp: -52 },
          { time: 1.9, kind: "reliant", x: 95, pattern: "sine", amp: 65, freq: 2.5 },
          { time: 2.3, kind: "reliant", x: 225, pattern: "sine", amp: -85, freq: 2.4 },
          { time: 2.7, kind: "reliant", x: 355, pattern: "sine", amp: 65, freq: 2.5 },
          { time: 4.2, kind: "borg", x: 130, hoverY: 190, strafeAmp: 55 },
          { time: 4.6, kind: "borg", x: 320, hoverY: 190, strafeAmp: -55 },
          { time: 6.0, kind: "inquiry", x: 225, hoverY: 155, strafeAmp: 90 },
          { time: 7.3, kind: "cloaker", x: 115, pattern: "cross", vx: 78 },
          { time: 7.8, kind: "cloaker", x: 335, pattern: "cross", vx: -78 },
        ]),
      ],
    },

    // =========================================================================
    // NEW SECTOR 06 — JUPITER STORM / BORG QUEEN'S SUPERCUBE (FINALE)
    // =========================================================================
    6: {
      id: 6,
      shortName: "JUPITER STORM",
      summary: "GREAT RED SPOT • FINAL BOSS: BORG SUPERCUBE (~90s)",
      bossName: "BORG QUEEN'S SUPERCUBE",
      alertText: "GREAT RED SPOT BREACH — BORG SUPERCUBE",
      bossType: "borg_supercube",
      victoryBonus: 55,
      bgStops: ["#180603", "#361108", "#120403"],
      nebulaPalette: [
        "rgba(224, 92, 36, 0.34)",
        "rgba(186, 46, 28, 0.30)",
        "rgba(248, 162, 74, 0.24)",
        "rgba(52, 185, 96, 0.16)",
      ],
      storm: true,
      startComm: { tag: "DATA", speaker: "COMMANDER DATA // HELM", text: "Entering Jupiter's Great Red Spot. Electromagnetic turbulence extreme!", tone: "fed" },
      bossComm: { tag: "QUEEN", speaker: "THE BORG QUEEN // SUPERCUBE", text: "At last, Locutus. Inside the storm, your legacy ends forever.", tone: "borg" },
      phase2Comm: { tag: "PICARD", speaker: "ADMIRAL PICARD", text: "Conduit nodes down! Evade the central Transwarp Beam and destroy the Nexus Core!", tone: "fed" },
      waves: [
        makeWave(6, 1, "RED SPOT LIGHTNING ENTRY", [
          { time: 0.5, kind: "borg", x: 120, hoverY: 165, strafeAmp: 55 },
          { time: 1.0, kind: "borg", x: 330, hoverY: 165, strafeAmp: -55 },
          { time: 2.0, kind: "reliant", x: 110, pattern: "sine", amp: 70, freq: 2.3 },
          { time: 2.6, kind: "reliant", x: 340, pattern: "sine", amp: -70, freq: 2.3 },
          { time: 3.4, kind: "pod", x: 225 },
          { time: 4.3, kind: "inquiry", x: 225, hoverY: 155, strafeAmp: 90 },
          { time: 5.6, kind: "asteroid", x: 110, vx: 18, vy: 94 },
          { time: 6.2, kind: "asteroid", x: 340, vx: -18, vy: 94 },
          { time: 7.2, kind: "borg", x: 145, hoverY: 185, strafeAmp: 55 },
          { time: 7.8, kind: "borg", x: 305, hoverY: 185, strafeAmp: -55 },
        ]),
        makeWave(6, 2, "ASSIMILATED ARMADA WALL", [
          { time: 0.5, kind: "inquiry", x: 115, hoverY: 165, strafeAmp: 50 },
          { time: 1.0, kind: "inquiry", x: 335, hoverY: 165, strafeAmp: -50 },
          { time: 2.1, kind: "reliant", x: 90, pattern: "cross", vx: 86 },
          { time: 2.6, kind: "reliant", x: 360, pattern: "cross", vx: -86 },
          { time: 3.8, kind: "borg", x: 120, hoverY: 188, strafeAmp: 50 },
          { time: 4.2, kind: "borg", x: 225, hoverY: 150, strafeAmp: 75 },
          { time: 4.6, kind: "borg", x: 330, hoverY: 188, strafeAmp: -50 },
          { time: 6.5, kind: "cloaker", x: 125, pattern: "sine", amp: 70, freq: 2.5 },
          { time: 7.1, kind: "cloaker", x: 325, pattern: "sine", amp: -70, freq: 2.5 },
          { time: 8.2, kind: "inquiry", x: 225, hoverY: 170, strafeAmp: 85 },
        ]),
        makeWave(6, 3, "STORM VORTEX AMBUSH", [
          { time: 0.5, kind: "asteroid", x: 100, vx: 15, vy: 95 },
          { time: 1.0, kind: "asteroid", x: 350, vx: -15, vy: 95 },
          { time: 1.6, kind: "cloaker", x: 110, pattern: "v_swoop", targetX: 185 },
          { time: 2.0, kind: "cloaker", x: 340, pattern: "v_swoop", targetX: 265 },
          { time: 2.9, kind: "pod", x: 150 },
          { time: 3.6, kind: "borg", x: 125, hoverY: 165, strafeAmp: 55 },
          { time: 4.1, kind: "borg", x: 325, hoverY: 165, strafeAmp: -55 },
          { time: 5.4, kind: "inquiry", x: 225, hoverY: 180, strafeAmp: 95 },
          { time: 6.6, kind: "reliant", x: 100, pattern: "sine", amp: 65, freq: 2.5 },
          { time: 7.2, kind: "reliant", x: 350, pattern: "sine", amp: -65, freq: 2.5 },
        ], { tag: "LA FORGE", speaker: "COMMODORE LA FORGE", text: "The Supercube is dead ahead in the eye of the storm! Keep pushing!", tone: "fed" }),
        makeWave(6, 4, "BORG NEXUS DEFENDERS", [
          { time: 0.5, kind: "borg", x: 105, hoverY: 170, strafeAmp: 48 },
          { time: 0.9, kind: "borg", x: 225, hoverY: 148, strafeAmp: 70 },
          { time: 1.3, kind: "borg", x: 345, hoverY: 170, strafeAmp: -48 },
          { time: 2.6, kind: "pod", x: 300 },
          { time: 3.4, kind: "inquiry", x: 135, hoverY: 188, strafeAmp: 55 },
          { time: 3.9, kind: "inquiry", x: 315, hoverY: 188, strafeAmp: -55 },
          { time: 5.4, kind: "reliant", x: 95, pattern: "cross", vx: 88 },
          { time: 5.9, kind: "reliant", x: 355, pattern: "cross", vx: -88 },
          { time: 7.0, kind: "cloaker", x: 225, pattern: "sine", amp: 100, freq: 2.6 },
          { time: 8.0, kind: "borg", x: 225, hoverY: 165, strafeAmp: 85 },
        ]),
        makeWave(6, 5, "TRANSDUCER BEACON RUN", [
          { time: 0.5, kind: "reliant", x: 105, pattern: "v_swoop", targetX: 175 },
          { time: 0.9, kind: "reliant", x: 345, pattern: "v_swoop", targetX: 275 },
          { time: 1.8, kind: "inquiry", x: 115, hoverY: 165, strafeAmp: 52 },
          { time: 2.2, kind: "inquiry", x: 335, hoverY: 165, strafeAmp: -52 },
          { time: 3.2, kind: "pod", x: 225 },
          { time: 4.1, kind: "borg", x: 120, hoverY: 190, strafeAmp: 55 },
          { time: 4.5, kind: "borg", x: 330, hoverY: 190, strafeAmp: -55 },
          { time: 5.8, kind: "asteroid", x: 165, vx: 14, vy: 98 },
          { time: 6.2, kind: "asteroid", x: 285, vx: -14, vy: 98 },
          { time: 7.2, kind: "inquiry", x: 225, hoverY: 158, strafeAmp: 90 },
          { time: 8.2, kind: "cloaker", x: 115, pattern: "sine", amp: 70, freq: 2.5 },
        ]),
        makeWave(6, 6, "EYE OF THE SUPERCUBE", [
          { time: 0.5, kind: "borg", x: 110, hoverY: 160, strafeAmp: 52 },
          { time: 0.8, kind: "borg", x: 340, hoverY: 160, strafeAmp: -52 },
          { time: 1.8, kind: "inquiry", x: 225, hoverY: 180, strafeAmp: 85 },
          { time: 2.8, kind: "reliant", x: 90, pattern: "sine", amp: 65, freq: 2.5 },
          { time: 3.3, kind: "reliant", x: 360, pattern: "sine", amp: -65, freq: 2.5 },
          { time: 4.5, kind: "borg", x: 130, hoverY: 192, strafeAmp: 55 },
          { time: 4.9, kind: "borg", x: 320, hoverY: 192, strafeAmp: -55 },
          { time: 6.2, kind: "inquiry", x: 135, hoverY: 158, strafeAmp: 50 },
          { time: 6.6, kind: "inquiry", x: 315, hoverY: 158, strafeAmp: -50 },
          { time: 7.8, kind: "cloaker", x: 225, pattern: "sine", amp: 100, freq: 2.6 },
        ]),
      ],
    },
  };

  const ENDLESS_CONFIG = {
    id: "endless",
    shortName: "ENDLESS",
    summary: "ENDLESS SURVIVAL • ALL FACTIONS • BOSS EVERY 4 WAVES",
    bgStops: ["#04030d", "#12071b", "#05040d"],
    nebulaPalette: [
      "rgba(232, 85, 69, 0.24)",
      "rgba(77, 166, 255, 0.22)",
      "rgba(72, 255, 141, 0.16)",
      "rgba(243, 156, 115, 0.20)",
    ],
    bossOrder: ["shrike", "borg_sphere", "stargazer", "borg_cube", "excelsior_ii", "borg_supercube"],
  };

  function generateEndlessWave(waveNum) {
    const events = [];
    const pool = ["scout", "cloaker", "raider", "borg", "reliant", "inquiry"];
    const maxIdx = Math.min(pool.length, 2 + Math.floor(waveNum / 2));
    const count = Math.min(16, 7 + waveNum);
    const span = 8.4;

    for (let i = 0; i < count; i++) {
      const t = 0.5 + (i / count) * span;
      const kind = pool[Math.floor(Math.random() * maxIdx)];
      const x = randomRange(85, LOGICAL_WIDTH - 85);
      if (kind === "scout" || kind === "cloaker" || kind === "reliant") {
        const patterns = ["sine", "v_swoop", "cross"];
        const pat = patterns[i % patterns.length];
        events.push({
          time: t,
          kind,
          x: pat === "cross" ? (i % 2 === 0 ? 80 : 370) : x,
          pattern: pat,
          amp: (i % 2 === 0 ? 1 : -1) * randomRange(55, 90),
          freq: randomRange(2.0, 2.6),
          targetX: clamp(x + randomRange(-70, 70), 90, LOGICAL_WIDTH - 90),
          vx: i % 2 === 0 ? 82 : -82,
        });
      } else {
        events.push({
          time: t,
          kind,
          x,
          hoverY: randomRange(148, 195),
          strafeAmp: (i % 2 === 0 ? 1 : -1) * randomRange(48, 92),
        });
      }
    }

    if (waveNum % 2 === 0) {
      events.push({ time: 3.4, kind: "pod", x: randomRange(120, LOGICAL_WIDTH - 120) });
    }
    if (waveNum % 3 === 0) {
      events.push({ time: 1.6, kind: "asteroid", x: 115, vx: 14, vy: 92 });
      events.push({ time: 5.2, kind: "asteroid", x: 335, vx: -14, vy: 92 });
    }

    return {
      kicker: `FRONTIER DAY // ENDLESS WAVE ${waveNum}`,
      title: waveNum % 4 === 0 ? "HOSTILE FLEET SURGE" : "RED ALERT INTERCEPT",
      events: events.sort((a, b) => a.time - b.time),
    };
  }

  // -------------------------------------------------------------------------
  // 4. TUNABLE GAMEPLAY SETTINGS & RUNTIME STATE
  // -------------------------------------------------------------------------
  const CONFIG = {
    thumbOffsetY: 78,
    shipFollowSpeed: 18,
    shipMarginX: 34,
    shipMarginTop: 76,
    shipMarginBottom: 46,
    shipHitRadius: 14,
    phaserSpeed: 1020,
    slowMoScale: 0.22,
    slowMoRecoveryWindow: 0.65,
    crystalPickupRadius: 28,
    podRescueRadius: 96,
    podRescueTime: 1.9,
    redAlertDuration: 2.6,
    shieldBubbleDuration: 6.0,
    megaBeamDuration: 2.6,
    torpedoSpeed: 650,
    comboDecayTime: 4.2,
    overchargeDuration: 8.0,
    maxParticles: 300,
  };

  const keys = {
    up: false,
    down: false,
    left: false,
    right: false,
    fire: false,
  };

  const state = {
    phase: "hangar", // "hangar" | "waves" | "red_alert" | "boss" | "boss_dying" | "victory" | "gameover"
    paused: false,
    currentSector: saveData.selectedSector, // 1..6 or "endless"
    isEndless: false,
    endlessWaveNum: 0,
    endlessActiveWave: null,

    isTouching: false,
    activePointerId: null,
    hasFlownThisMission: false,
    pointerX: LOGICAL_WIDTH / 2,
    pointerY: logicalHeight * 0.78,

    timeScale: 1.0,
    slowMoRemaining: 0,
    elapsed: 0,
    warpTimer: 0,
    warpMode: "in", // "in" | "out"

    score: 0,
    kills: 0,
    totalEnemiesSpawned: 0,
    totalPodsSpawned: 0,
    tookDamageThisRun: false,
    crystalsEarnedThisRun: 0,
    podsRescued: 0,

    // Combo & Overcharge
    comboKills: 0,
    comboMult: 1,
    maxComboMult: 1,
    comboTimer: 0,
    overchargeTimer: 0,
    sinceLastDamage: 99,

    // Wave / Director / End delay
    waveIndex: 0,
    waveTime: 0,
    waveEventCursor: 0,
    waveClearDelay: 0,
    waveBannerTimer: 0,
    redAlertTimer: 0,
    redAlertAlarmCooldown: 0,
    endDelayTimer: 0,
    pendingVictory: null,

    // Crew Comms Hail
    commsTimer: 0,

    // Screen FX & Jupiter Storm
    shakeTimer: 0,
    shakePower: 0,
    damageFlash: 0,
    redAlertPulse: 0,
    empFlash: 0,
    lightningFlash: 0,
    lightningCooldown: 4.5,

    abilities: {
      shieldCharges: 2,
      empCharges: 2,
      megaCharges: 2,
      shieldTimer: 0,
      megaTimer: 0,
    },

    torpedoes: 3,
    torpedoCooldown: 0,

    ship: {
      x: LOGICAL_WIDTH / 2,
      y: logicalHeight * 0.74,
      targetX: LOGICAL_WIDTH / 2,
      targetY: logicalHeight * 0.74,
      vx: 0,
      vy: 0,
      bank: 0,
      hp: 100,
      maxHp: 100,
      invulnDuration: 0.9,
      alive: true,
      invulnTimer: 0,
      fireCooldown: 0,
      muzzleFlash: 0,
      transportGlow: 0,
    },

    stars: [],
    nebulae: [],
    phasers: [],
    torpedoProjectiles: [],
    torpedoPickups: [],
    powerups: [],
    enemyBullets: [],
    bossBeams: [],
    portalRifts: [],
    enemies: [],
    asteroids: [],
    crystals: [],
    pods: [],
    boss: null,
    particles: [],
    shockwaves: [],
    hexRipples: [],
    floatingTexts: [],
    transportBeams: [],
  };

  function getSelectedShip() {
    if (saveData.enterpriseUnlocked && saveData.selectedShip === "enterprise_d") return "enterprise_d";
    if (saveData.titanUnlocked && saveData.selectedShip === "titan_a") return "titan_a";
    return "la_sirena";
  }

  function getPhaserStats() {
    const idx = saveData.upgrades.phasers - 1;
    const ship = getSelectedShip();
    const shipDmg = ship === "enterprise_d" ? 1.2 : ship === "titan_a" ? 1.12 : 1.0;
    const ocRate = state.overchargeTimer > 0 ? 0.68 : 1.0;
    const ocDmg = state.overchargeTimer > 0 ? 1.35 : 1.0;
    return {
      level: saveData.upgrades.phasers,
      cooldown: UPGRADE_TIERS.phasers.cooldown[idx] * ocRate,
      damage: UPGRADE_TIERS.phasers.damage[idx] * shipDmg * ocDmg,
    };
  }

  function getShieldStats() {
    const idx = saveData.upgrades.shields - 1;
    const ship = getSelectedShip();
    const mult = ship === "enterprise_d" ? 1.65 : ship === "titan_a" ? 1.4 : 1.0;
    return {
      maxHp: Math.round(UPGRADE_TIERS.shields.maxHp[idx] * mult),
      invuln: UPGRADE_TIERS.shields.invuln[idx] + (ship === "enterprise_d" ? 0.18 : ship === "titan_a" ? 0.12 : 0),
    };
  }

  function getMagnetStats() {
    const idx = saveData.upgrades.magnet - 1;
    return {
      radius: UPGRADE_TIERS.magnet.radius[idx],
      pullSpeed: UPGRADE_TIERS.magnet.pullSpeed[idx],
    };
  }

  function getTorpedoStats() {
    const idx = saveData.upgrades.torpedoes - 1;
    return {
      startCount: UPGRADE_TIERS.torpedoes.startCount[idx],
      maxCount: UPGRADE_TIERS.torpedoes.maxCount[idx],
      yieldMult: UPGRADE_TIERS.torpedoes.yieldMult[idx],
      splashRadius: UPGRADE_TIERS.torpedoes.splashRadius[idx],
    };
  }

  function getTacticalStats() {
    const idx = saveData.upgrades.tactical - 1;
    return {
      charges: UPGRADE_TIERS.tactical.charges[idx],
      slowMoDur: UPGRADE_TIERS.tactical.slowMoDur[idx],
      durMult: UPGRADE_TIERS.tactical.durMult[idx],
    };
  }

  function countTotalMedals() {
    let total = 0;
    for (let s = 1; s <= 6; s++) {
      const m = saveData.medals[s];
      if (!m) continue;
      if (m.cleared) total++;
      if (m.hostiles) total++;
      if (m.pods) total++;
      if (m.untouched) total++;
    }
    return total;
  }

  // -------------------------------------------------------------------------
  // 5. CREW COMMS HAILS
  // -------------------------------------------------------------------------
  function showComms(comm) {
    if (!comm) return;
    commsTag.textContent = comm.tag || "STARFLEET";
    commsSpeaker.textContent = comm.speaker || "TACTICAL HAIL";
    commsText.textContent = comm.text || "";
    commsBanner.classList.remove("hostile", "borg");
    if (comm.tone === "hostile") commsBanner.classList.add("hostile");
    else if (comm.tone === "borg") commsBanner.classList.add("borg");
    commsBanner.classList.add("visible");
    state.commsTimer = 3.8;
    SFX.commsHail();
  }

  // -------------------------------------------------------------------------
  // 6. HANGAR UI (6 Sectors + Endless, 3 Ships, 5 Upgrades)
  // -------------------------------------------------------------------------
  function renderHangarUI() {
    hangarDilithium.textContent = saveData.dilithium.toLocaleString();
    hangarBestScore.textContent = saveData.bestScore.toLocaleString();
    hangarMedals.textContent = `${countTotalMedals()}/24`;
    hangarWins.textContent = String(saveData.missionsWon);

    const isEndlessSel = saveData.selectedSector === "endless";

    // 1) 6 Campaign Sectors
    for (let secId = 1; secId <= 6; secId++) {
      const { btn, status, medals } = sectorBtns[secId];
      const unlocked = secId <= saveData.unlockedSector;
      const selected = !isEndlessSel && secId === saveData.selectedSector;
      const m = saveData.medals[secId] || {};
      const starStr =
        (m.cleared ? "★" : "☆") +
        (m.hostiles ? "★" : "☆") +
        (m.pods ? "★" : "☆") +
        (m.untouched ? "★" : "☆");
      medals.textContent = starStr;

      btn.classList.toggle("locked", !unlocked);
      btn.classList.toggle("unlocked", unlocked && !selected);
      btn.classList.toggle("selected", selected);
      btn.disabled = !unlocked;

      status.textContent = !unlocked ? "LOCKED" : selected ? "SELECTED" : "READY";
    }

    // Endless tab
    sectorBtnEndless.classList.toggle("selected", isEndlessSel);
    endlessBestTag.textContent = `BEST WAVE ${saveData.endlessBestWave}`;

    if (isEndlessSel) {
      sectorDescLine.textContent = ENDLESS_CONFIG.summary;
      launchBtnText.textContent = "ENGAGE // ENDLESS SURVIVAL";
      launchBtn.classList.add("endless-launch");
    } else {
      const activeSec = SECTORS[saveData.selectedSector] || SECTORS[1];
      sectorDescLine.textContent = activeSec.summary;
      launchBtnText.textContent = `ENGAGE // SECTOR 0${activeSec.id}`;
      launchBtn.classList.remove("endless-launch");
    }

    // 2) Starship Bay (3 Hero Ships)
    const activeShip = getSelectedShip();

    selectSirenaBtn.classList.toggle("selected", activeShip === "la_sirena");
    selectSirenaBtn.classList.toggle("available", activeShip !== "la_sirena");
    sirenaState.textContent = activeShip === "la_sirena" ? "ACTIVE" : "SELECT";

    if (saveData.titanUnlocked) {
      selectTitanBtn.disabled = false;
      selectTitanBtn.classList.toggle("selected", activeShip === "titan_a");
      selectTitanBtn.classList.toggle("available", activeShip !== "titan_a");
      selectTitanBtn.classList.remove("can-buy");
      titanState.textContent = activeShip === "titan_a" ? "ACTIVE" : "SELECT";
    } else {
      const canBuy = saveData.dilithium >= TITAN_UNLOCK_COST;
      selectTitanBtn.disabled = !canBuy;
      selectTitanBtn.classList.remove("selected", "available");
      selectTitanBtn.classList.toggle("can-buy", canBuy);
      titanState.textContent = `◆ ${TITAN_UNLOCK_COST}`;
    }

    if (saveData.enterpriseUnlocked) {
      selectEnterpriseBtn.disabled = false;
      selectEnterpriseBtn.classList.toggle("selected", activeShip === "enterprise_d");
      selectEnterpriseBtn.classList.toggle("available", activeShip !== "enterprise_d");
      selectEnterpriseBtn.classList.remove("can-buy");
      enterpriseState.textContent = activeShip === "enterprise_d" ? "ACTIVE" : "SELECT";
    } else {
      const canBuy = saveData.dilithium >= ENTERPRISE_UNLOCK_COST;
      selectEnterpriseBtn.disabled = !canBuy;
      selectEnterpriseBtn.classList.remove("selected", "available");
      selectEnterpriseBtn.classList.toggle("can-buy", canBuy);
      enterpriseState.textContent = `◆ ${ENTERPRISE_UNLOCK_COST}`;
    }

    shipPerkLine.textContent =
      activeShip === "enterprise_d"
        ? "ENT-D • +65% SHLD • AUTO-REGEN • TWIN TORP"
        : activeShip === "titan_a"
        ? "TITAN-A • +40% SHIELDS • QUANTUM TORPS"
        : "LA SIRENA • +15% SPEED • TIGHT HITBOX";

    // 3) 5 Permanent Upgrade Tracks
    ["phasers", "shields", "magnet", "torpedoes", "tactical"].forEach((key) => {
      const tier = UPGRADE_TIERS[key];
      const ui = upgradeUI[key];
      const level = saveData.upgrades[key];
      const isMax = level >= tier.maxLevel;
      const nextCost = isMax ? 0 : tier.costs[level - 1];

      ui.lvl.textContent = isMax ? "MAXED" : `LV ${level}/${tier.maxLevel}`;
      ui.desc.textContent = tier.descriptions[level - 1];

      ui.pips.innerHTML = "";
      for (let i = 1; i <= tier.maxLevel; i++) {
        const pip = document.createElement("span");
        pip.className = i <= level ? "pip filled" : "pip";
        ui.pips.appendChild(pip);
      }

      if (isMax) {
        ui.cost.textContent = "MAX";
        ui.btn.disabled = true;
      } else {
        ui.cost.textContent = `◆ ${nextCost}`;
        ui.btn.disabled = saveData.dilithium < nextCost;
      }
    });
  }

  for (let secId = 1; secId <= 6; secId++) {
    sectorBtns[secId].btn.addEventListener("click", () => {
      if (secId > saveData.unlockedSector) return;
      saveData.selectedSector = secId;
      state.currentSector = secId;
      persistSave();
      SFX.lcarsBeep(740 + secId * 45);
      initSpaceBackground(secId);
      renderHangarUI();
    });
  }

  sectorBtnEndless.addEventListener("click", () => {
    saveData.selectedSector = "endless";
    state.currentSector = "endless";
    persistSave();
    SFX.lcarsBeep(960);
    initSpaceBackground("endless");
    renderHangarUI();
  });

  selectSirenaBtn.addEventListener("click", () => {
    saveData.selectedShip = "la_sirena";
    persistSave();
    SFX.lcarsBeep(780);
    renderHangarUI();
  });

  selectTitanBtn.addEventListener("click", () => {
    if (!saveData.titanUnlocked) {
      if (saveData.dilithium < TITAN_UNLOCK_COST) return;
      saveData.dilithium -= TITAN_UNLOCK_COST;
      saveData.titanUnlocked = true;
      saveData.selectedShip = "titan_a";
      persistSave();
      SFX.upgradeChime();
      renderHangarUI();
      return;
    }
    saveData.selectedShip = "titan_a";
    persistSave();
    SFX.lcarsBeep(900);
    renderHangarUI();
  });

  selectEnterpriseBtn.addEventListener("click", () => {
    if (!saveData.enterpriseUnlocked) {
      if (saveData.dilithium < ENTERPRISE_UNLOCK_COST) return;
      saveData.dilithium -= ENTERPRISE_UNLOCK_COST;
      saveData.enterpriseUnlocked = true;
      saveData.selectedShip = "enterprise_d";
      persistSave();
      SFX.upgradeChime();
      renderHangarUI();
      return;
    }
    saveData.selectedShip = "enterprise_d";
    persistSave();
    SFX.lcarsBeep(980);
    renderHangarUI();
  });

  Object.keys(upgradeUI).forEach((key) => {
    upgradeUI[key].btn.addEventListener("click", () => {
      const tier = UPGRADE_TIERS[key];
      const currentLevel = saveData.upgrades[key];
      if (currentLevel >= tier.maxLevel) return;
      const cost = tier.costs[currentLevel - 1];
      if (saveData.dilithium < cost) return;

      saveData.dilithium -= cost;
      saveData.upgrades[key] = currentLevel + 1;
      persistSave();
      SFX.upgradeChime();
      haptic(18);
      renderHangarUI();
    });
  });

  function openHangar() {
    state.phase = "hangar";
    state.paused = false;
    state.currentSector = saveData.selectedSector;
    state.isEndless = saveData.selectedSector === "endless";
    state.isTouching = false;
    state.activePointerId = null;
    state.slowMoRemaining = 0;
    state.timeScale = 1.0;
    state.endDelayTimer = 0;
    state.pendingVictory = null;
    state.warpTimer = 0;

    state.phasers = [];
    state.torpedoProjectiles = [];
    state.torpedoPickups = [];
    state.powerups = [];
    state.enemyBullets = [];
    state.bossBeams = [];
    state.portalRifts = [];
    state.enemies = [];
    state.asteroids = [];
    state.crystals = [];
    state.pods = [];
    state.boss = null;
    state.shockwaves = [];
    state.hexRipples = [];
    state.floatingTexts = [];
    state.transportBeams = [];

    state.ship.alive = true;
    state.ship.x = LOGICAL_WIDTH / 2;
    state.ship.y = logicalHeight * 0.72;
    state.ship.targetX = state.ship.x;
    state.ship.targetY = state.ship.y;
    state.abilities.shieldTimer = 0;
    state.abilities.megaTimer = 0;

    pauseBtn.classList.add("hidden");
    pauseScreen.classList.remove("visible");
    hudTop.classList.add("hidden");
    verticalGauge.classList.add("hidden");
    torpedoBtn.classList.add("hidden");
    startHint.classList.add("hidden");
    waveBanner.classList.remove("visible");
    redAlertBanner.classList.remove("visible");
    commsBanner.classList.remove("visible");
    bossBarWrap.classList.remove("visible");
    abilityDock.classList.remove("visible");
    endScreen.classList.remove("visible", "gameover");

    SFX.setMusicMode("hangar");
    initSpaceBackground(saveData.selectedSector);
    renderHangarUI();
    hangarScreen.classList.add("visible");
  }

  launchBtn.addEventListener("click", () => {
    SFX.unlockAudio();
    SFX.lcarsBeep(940, 0.09);
    startNewMission();
  });

  hangarBtn.addEventListener("click", () => {
    SFX.lcarsBeep(740);
    openHangar();
  });

  retryBtn.addEventListener("click", () => {
    SFX.lcarsBeep(880);
    startNewMission();
  });

  nextSectorBtn.addEventListener("click", () => {
    SFX.lcarsBeep(980);
    if (!state.isEndless && typeof state.currentSector === "number" && state.currentSector < 6) {
      saveData.selectedSector = Math.min(saveData.unlockedSector, state.currentSector + 1);
      persistSave();
    }
    startNewMission();
  });

  // -------------------------------------------------------------------------
  // 7. PAUSE & AUTO-PAUSE
  // -------------------------------------------------------------------------
  function setPaused(val) {
    if (!isPlayablePhase() || !state.ship.alive) return;
    if (state.paused === val) return;
    state.paused = val;
    if (val) {
      state.isTouching = false;
      state.activePointerId = null;
      keys.up = keys.down = keys.left = keys.right = keys.fire = false;
      const secTitle = state.isEndless
        ? `FRONTIER DAY ENDLESS // WAVE ${state.endlessWaveNum}`
        : `SECTOR 0${state.currentSector} // ${SECTORS[state.currentSector].shortName}`;
      pauseSub.textContent = secTitle;
      pauseScreen.classList.add("visible");
      SFX.setMusicMode("paused");
      SFX.lcarsBeep(620);
    } else {
      pauseScreen.classList.remove("visible");
      SFX.setMusicMode(state.phase === "boss" || state.phase === "red_alert" ? "boss" : "battle");
      SFX.lcarsBeep(880);
    }
  }

  function togglePause() {
    setPaused(!state.paused);
  }

  resumeBtn.addEventListener("click", () => setPaused(false));
  abortBtn.addEventListener("click", () => {
    SFX.lcarsBeep(540);
    openHangar();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && isPlayablePhase() && !state.paused && state.ship.alive) {
      setPaused(true);
    }
  });

  // -------------------------------------------------------------------------
  // 8. SPECIAL ABILITIES & PHOTON / QUANTUM / BURST TORPEDOES
  // -------------------------------------------------------------------------
  function activateAbility(kind) {
    if (!isPlayablePhase() || !state.ship.alive || state.paused) return;
    const tac = getTacticalStats();

    if (kind === "shield") {
      if (state.abilities.shieldCharges <= 0 || state.abilities.shieldTimer > 0.2) return;
      state.abilities.shieldCharges -= 1;
      state.abilities.shieldTimer = CONFIG.shieldBubbleDuration * tac.durMult;
      SFX.lcarsBeep(980, 0.11);
      haptic(25);
      spawnHexRipple(state.ship.x, state.ship.y, "#7CE0F9", 46);
      spawnFloatingText(state.ship.x, state.ship.y - 44, "SHIELD BUBBLE ONLINE!", "#7CE0F9");
      spawnExplosion(state.ship.x, state.ship.y, ["#7CE0F9", "#4DA6FF", "#F2EFE9"], 16, 52, 2);
    } else if (kind === "emp") {
      if (state.abilities.empCharges <= 0) return;
      state.abilities.empCharges -= 1;
      state.empFlash = 1.0;
      SFX.empBlast();
      haptic([35, 25, 55]);
      triggerShake(11, 0.32);
      spawnFloatingText(state.ship.x, state.ship.y - 44, "EMP BLAST!", "#F9E2AE");

      state.shockwaves.push(
        { x: state.ship.x, y: state.ship.y, radius: 16, maxRadius: 560, life: 1.0, color: "#F39C73" },
        { x: state.ship.x, y: state.ship.y, radius: 8, maxRadius: 480, life: 1.0, color: "#7CE0F9" }
      );

      for (const b of state.enemyBullets) {
        spawnHitSparks(b.x, b.y, "#7CE0F9");
      }
      state.enemyBullets = [];
      state.portalRifts = [];

      const empDmg = Math.round(13 * tac.durMult);
      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        e.hp -= empDmg;
        e.hitFlash = 1.0;
        spawnHitSparks(e.x, e.y, "#F9E2AE");
        if (e.hp <= 0) destroyEnemy(j, true);
      }

      for (let k = state.asteroids.length - 1; k >= 0; k--) {
        const a = state.asteroids[k];
        a.hp -= empDmg;
        if (a.hp <= 0) destroyAsteroid(k);
      }

      if (state.boss && state.phase === "boss" && state.boss.entered) {
        damageBossCoreOrGenerators(24 * tac.durMult, state.boss.x, state.boss.y, true);
      }
    } else if (kind === "mega") {
      if (state.abilities.megaCharges <= 0 || state.abilities.megaTimer > 0.2) return;
      state.abilities.megaCharges -= 1;
      state.abilities.megaTimer = CONFIG.megaBeamDuration * tac.durMult;
      SFX.megaBeam();
      haptic([30, 20, 40]);
      triggerShake(6, 0.3);
      spawnFloatingText(state.ship.x, state.ship.y - 44, "MEGA-PHASER ENGAGED!", "#E85545");
    }

    updateAbilityDockUI();
  }

  [btnShield, btnEmp, btnMega].forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => e.stopPropagation());
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      activateAbility(btn.dataset.ability);
    });
  });

  function updateAbilityDockUI() {
    const showDock =
      isPlayablePhase() &&
      !state.paused &&
      state.ship.alive &&
      !state.isTouching &&
      state.hasFlownThisMission;

    abilityDock.classList.toggle("visible", showDock);

    countShield.textContent = String(state.abilities.shieldCharges);
    countEmp.textContent = String(state.abilities.empCharges);
    countMega.textContent = String(state.abilities.megaCharges);

    btnShield.disabled = state.abilities.shieldCharges <= 0 || state.abilities.shieldTimer > 0.2;
    btnEmp.disabled = state.abilities.empCharges <= 0;
    btnMega.disabled = state.abilities.megaCharges <= 0 || state.abilities.megaTimer > 0.2;

    btnShield.classList.toggle("active-glow", state.abilities.shieldTimer > 0);
    btnMega.classList.toggle("active-glow", state.abilities.megaTimer > 0);
  }

  function updateTorpedoUI() {
    const visible = isPlayablePhase() && state.ship.alive;
    const ship = getSelectedShip();
    const isQuantum = ship === "titan_a";
    const isBurst = ship === "enterprise_d";
    torpedoBtn.classList.toggle("hidden", !visible);
    torpedoBtn.classList.toggle("quantum", isQuantum);
    torpedoBtn.classList.toggle("burst", isBurst);
    torpTypeLabel.textContent = isBurst ? "TWIN" : isQuantum ? "QUANTUM" : "PHOTON";
    torpedoCountEl.textContent = String(state.torpedoes);
    torpedoBtn.disabled = state.torpedoes <= 0 || state.torpedoCooldown > 0;
  }

  function launchTorpedo() {
    if (!isPlayablePhase() || !state.ship.alive || state.paused) return;
    if (state.torpedoes <= 0 || state.torpedoCooldown > 0) return;

    const ship = getSelectedShip();
    const tStats = getTorpedoStats();
    const isQuantum = ship === "titan_a";
    const isEnterprise = ship === "enterprise_d";

    state.torpedoes -= 1;
    state.torpedoCooldown = 0.4;

    SFX.torpedoLaunch(isQuantum || isEnterprise);
    haptic(30);
    triggerShake(4.5, 0.14);

    if (isEnterprise) {
      // USS Enterprise-D fires a twin converging Galaxy torpedo salvo!
      [-18, 18].forEach((ox) => {
        state.torpedoProjectiles.push({
          x: state.ship.x + ox,
          y: state.ship.y - 30,
          vx: ox * 1.4,
          vy: -CONFIG.torpedoSpeed * 1.04,
          isQuantum: true,
          damage: 14 * tStats.yieldMult,
          splashDamage: 9 * tStats.yieldMult,
          splashRadius: tStats.splashRadius,
          age: 0,
        });
      });
      spawnFloatingText(state.ship.x, state.ship.y - 46, "TWIN SALVO!", "#F9E2AE");
    } else {
      state.torpedoProjectiles.push({
        x: state.ship.x,
        y: state.ship.y - 34,
        vx: 0,
        vy: -CONFIG.torpedoSpeed,
        isQuantum,
        damage: (isQuantum ? 20 : 16) * tStats.yieldMult,
        splashDamage: (isQuantum ? 12 : 10) * tStats.yieldMult,
        splashRadius: tStats.splashRadius,
        age: 0,
      });
      spawnFloatingText(
        state.ship.x,
        state.ship.y - 46,
        isQuantum ? "QUANTUM TORPEDO!" : "PHOTON TORPEDO!",
        isQuantum ? "#7CE0F9" : "#F39C73"
      );
    }

    updateTorpedoUI();
  }

  torpedoBtn.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    e.preventDefault();
    launchTorpedo();
  });
  torpedoBtn.addEventListener("click", (e) => e.stopPropagation());

  // -------------------------------------------------------------------------
  // 9. HIGH-DPI CANVAS & LAYERED SECTOR BACKGROUNDS
  // -------------------------------------------------------------------------
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const oldHeight = logicalHeight;

    logicalHeight = Math.max(
      640,
      Math.min(1040, Math.round(LOGICAL_WIDTH * (rect.height / rect.width)))
    );

    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    const scaleX = canvas.width / LOGICAL_WIDTH;
    const scaleY = canvas.height / logicalHeight;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

    if (oldHeight > 0 && oldHeight !== logicalHeight) {
      const ratio = logicalHeight / oldHeight;
      state.ship.y = clamp(state.ship.y * ratio, CONFIG.shipMarginTop, logicalHeight - CONFIG.shipMarginBottom);
      state.ship.targetY = clamp(
        state.ship.targetY * ratio,
        CONFIG.shipMarginTop,
        logicalHeight - CONFIG.shipMarginBottom
      );
      initSpaceBackground(state.currentSector);
    }
  }

  function getSectorTheme(secId) {
    if (secId === "endless") return ENDLESS_CONFIG;
    return SECTORS[secId] || SECTORS[1];
  }

  function initSpaceBackground(sectorId = 1) {
    const sec = getSectorTheme(sectorId);
    state.stars = [];
    state.nebulae = [];

    const starTint =
      sectorId === 6
        ? "#ffd5a8"
        : sectorId === 3
        ? "#b8ffd4"
        : sectorId === 2
        ? "#ffe8cc"
        : sectorId === "endless"
        ? "#ffd0d0"
        : "#d7e8ff";

    const layers = [
      { count: 72, minSpeed: 24, maxSpeed: 42, minSize: 0.7, maxSize: 1.3, alpha: 0.45, color: "#9eb8e8" },
      { count: 48, minSpeed: 68, maxSpeed: 105, minSize: 1.1, maxSize: 1.9, alpha: 0.78, color: starTint },
      { count: 24, minSpeed: 155, maxSpeed: 225, minSize: 1.6, maxSize: 2.5, alpha: 0.96, color: "#ffffff" },
    ];

    layers.forEach((layer, layerIndex) => {
      for (let i = 0; i < layer.count; i++) {
        state.stars.push({
          x: Math.random() * LOGICAL_WIDTH,
          y: Math.random() * logicalHeight,
          speed: randomRange(layer.minSpeed, layer.maxSpeed),
          size: randomRange(layer.minSize, layer.maxSize),
          baseAlpha: layer.alpha * randomRange(0.65, 1.0),
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: randomRange(1.5, 4.5),
          color: layer.color,
          streak: layerIndex === 2,
        });
      }
    });

    for (let i = 0; i < 6; i++) {
      state.nebulae.push({
        x: randomRange(30, LOGICAL_WIDTH - 30),
        y: (logicalHeight / 5) * i + randomRange(-40, 40),
        radius: randomRange(145, 245),
        speed: i < 3 ? randomRange(14, 22) : randomRange(28, 42),
        color: sec.nebulaPalette[i % sec.nebulaPalette.length],
      });
    }
  }

  // -------------------------------------------------------------------------
  // 10. MISSION START & END LIFECYCLE
  // -------------------------------------------------------------------------
  function startNewMission() {
    const isEndless = saveData.selectedSector === "endless";
    const sec = isEndless ? ENDLESS_CONFIG : SECTORS[saveData.selectedSector] || SECTORS[1];
    const shieldStats = getShieldStats();
    const torpStats = getTorpedoStats();
    const tacStats = getTacticalStats();

    state.isEndless = isEndless;
    state.currentSector = isEndless ? "endless" : sec.id;
    state.phase = "waves";
    state.paused = false;
    state.isTouching = false;
    state.activePointerId = null;
    state.hasFlownThisMission = false;
    state.timeScale = 1.0;
    state.slowMoRemaining = 0;
    state.endDelayTimer = 0;
    state.pendingVictory = null;

    // Dramatic Star Trek Warp-In transition!
    state.warpTimer = 1.05;
    state.warpMode = "in";
    SFX.warpJump();
    SFX.setMusicMode("battle");

    state.score = 0;
    state.kills = 0;
    state.totalEnemiesSpawned = 0;
    state.totalPodsSpawned = 0;
    state.tookDamageThisRun = false;
    state.crystalsEarnedThisRun = 0;
    state.podsRescued = 0;

    state.comboKills = 0;
    state.comboMult = 1;
    state.maxComboMult = 1;
    state.comboTimer = 0;
    state.overchargeTimer = 0;
    state.sinceLastDamage = 99;

    state.waveIndex = 0;
    state.endlessWaveNum = 1;
    state.endlessActiveWave = isEndless ? generateEndlessWave(1) : null;
    state.waveTime = 0;
    state.waveEventCursor = 0;
    state.waveClearDelay = 0;
    state.redAlertTimer = 0;
    state.redAlertAlarmCooldown = 0;

    state.shakeTimer = 0;
    state.shakePower = 0;
    state.damageFlash = 0;
    state.redAlertPulse = 0;
    state.empFlash = 0;
    state.lightningFlash = 0;
    state.lightningCooldown = 3.5;

    state.abilities.shieldCharges = tacStats.charges;
    state.abilities.empCharges = tacStats.charges;
    state.abilities.megaCharges = tacStats.charges;
    state.abilities.shieldTimer = 0;
    state.abilities.megaTimer = 0;

    state.torpedoes = torpStats.startCount;
    state.torpedoCooldown = 0;

    state.ship.x = LOGICAL_WIDTH / 2;
    state.ship.y = logicalHeight * 0.74;
    state.ship.targetX = state.ship.x;
    state.ship.targetY = state.ship.y;
    state.ship.vx = 0;
    state.ship.vy = 0;
    state.ship.bank = 0;
    state.ship.maxHp = shieldStats.maxHp;
    state.ship.hp = shieldStats.maxHp;
    state.ship.invulnDuration = shieldStats.invuln;
    state.ship.alive = true;
    state.ship.invulnTimer = 0;
    state.ship.fireCooldown = 0;
    state.ship.muzzleFlash = 0;
    state.ship.transportGlow = 0;

    state.phasers = [];
    state.torpedoProjectiles = [];
    state.torpedoPickups = [];
    state.powerups = [];
    state.enemyBullets = [];
    state.bossBeams = [];
    state.portalRifts = [];
    state.enemies = [];
    state.asteroids = [];
    state.crystals = [];
    state.pods = [];
    state.boss = null;
    state.particles = [];
    state.shockwaves = [];
    state.hexRipples = [];
    state.floatingTexts = [];
    state.transportBeams = [];

    initSpaceBackground(state.currentSector);

    const activeShip = getSelectedShip();
    hudShipTag.textContent =
      activeShip === "enterprise_d" ? "ENT-D" : activeShip === "titan_a" ? "TITAN-A" : "SIRENA";
    hudSectorTag.textContent = isEndless ? "W-01" : `SEC 0${sec.id}`;

    hangarScreen.classList.remove("visible");
    pauseScreen.classList.remove("visible");
    endScreen.classList.remove("visible", "gameover");
    bossBarWrap.classList.remove("visible");
    redAlertBanner.classList.remove("visible");
    commsBanner.classList.remove("visible");
    pauseBtn.classList.remove("hidden");
    hudTop.classList.remove("hidden");
    verticalGauge.classList.remove("hidden");
    startHint.classList.remove("hidden");

    const firstWave = isEndless ? state.endlessActiveWave : sec.waves[0];
    showWaveBanner(firstWave.kicker, firstWave.title);
    if (!isEndless && sec.startComm) {
      showComms(sec.startComm);
    } else if (isEndless) {
      showComms({
        tag: "SEVEN",
        speaker: "SEVEN OF NINE // RED ALERT",
        text: "All hostile factions converging on Frontier Day! Survive as long as you can!",
        tone: "fed",
      });
    }

    updateHUD();
    updateAbilityDockUI();
    updateTorpedoUI();
  }

  function showWaveBanner(kicker, title) {
    waveKicker.textContent = kicker;
    waveTitle.textContent = title;
    waveBanner.classList.add("visible");
    state.waveBannerTimer = 2.1;
  }

  function triggerEndScreen(victory) {
    state.phase = victory ? "victory" : "gameover";
    state.paused = false;
    state.isTouching = false;
    state.activePointerId = null;
    state.slowMoRemaining = 0;
    state.abilities.megaTimer = 0;
    state.endDelayTimer = 0;
    state.pendingVictory = null;

    SFX.setMusicMode("hangar");

    let subtitleText = "";
    let showNextBtn = false;

    if (state.isEndless) {
      if (state.endlessWaveNum > saveData.endlessBestWave) {
        saveData.endlessBestWave = state.endlessWaveNum;
      }
      endMedalsRow.classList.add("hidden");
      endKicker.textContent = `FRONTIER DAY ENDLESS // WAVE ${state.endlessWaveNum}`;
      endTitle.textContent = "SIGNAL LOST";
      subtitleText = `Survived to Wave ${state.endlessWaveNum} (Best: Wave ${saveData.endlessBestWave})`;
    } else {
      const sec = SECTORS[state.currentSector] || SECTORS[1];
      endMedalsRow.classList.remove("hidden");

      const runMedals = {
        cleared: victory,
        hostiles:
          victory &&
          state.totalEnemiesSpawned > 0 &&
          state.kills / state.totalEnemiesSpawned >= 0.7,
        pods:
          victory &&
          (state.totalPodsSpawned === 0 || state.podsRescued >= state.totalPodsSpawned),
        untouched: victory && !state.tookDamageThisRun,
      };

      const savedM = saveData.medals[sec.id] || {
        cleared: false,
        hostiles: false,
        pods: false,
        untouched: false,
      };

      let newMedalCount = 0;
      ["cleared", "hostiles", "pods", "untouched"].forEach((k) => {
        const newly = runMedals[k] && !savedM[k];
        if (newly) {
          savedM[k] = true;
          newMedalCount++;
        }
        medalEls[k].classList.toggle("earned", runMedals[k] || savedM[k]);
        medalEls[k].classList.toggle("newly-earned", newly);
      });
      saveData.medals[sec.id] = savedM;

      let unlockedMsg = "";
      let bonusTotal = 0;
      if (victory) {
        SFX.upgradeChime();
        saveData.missionsWon += 1;
        bonusTotal = sec.victoryBonus + newMedalCount * MEDAL_BONUS;
        saveData.dilithium += bonusTotal;
        state.crystalsEarnedThisRun += bonusTotal;

        if (sec.id < 6 && saveData.unlockedSector < sec.id + 1) {
          saveData.unlockedSector = sec.id + 1;
          saveData.selectedSector = sec.id + 1;
          unlockedMsg = ` • SEC 0${sec.id + 1} UNLOCKED!`;
        }
        showNextBtn = sec.id < 6;
      }

      endKicker.textContent = victory
        ? `SECTOR 0${sec.id} // MISSION ACCOMPLISHED`
        : "HULL BREACH // SIGNAL LOST";
      endTitle.textContent = victory ? "MISSION COMPLETE" : "GAME OVER";
      subtitleText = victory
        ? `+${sec.victoryBonus}◆ Clear${newMedalCount > 0 ? ` +${newMedalCount * MEDAL_BONUS}◆ Medals` : ""}${unlockedMsg}`
        : "Return to the Hangar to spend Dilithium on upgrades!";
    }

    if (state.score > saveData.bestScore) {
      saveData.bestScore = state.score;
    }
    persistSave();

    pauseBtn.classList.add("hidden");
    pauseScreen.classList.remove("visible");
    redAlertBanner.classList.remove("visible");
    commsBanner.classList.remove("visible");
    abilityDock.classList.remove("visible");
    torpedoBtn.classList.add("hidden");
    if (victory) bossBarWrap.classList.remove("visible");

    endScreen.classList.toggle("gameover", !victory);
    endSubtitle.textContent = subtitleText;
    nextSectorBtn.classList.toggle("hidden", !showNextBtn);
    if (showNextBtn) {
      nextSectorBtn.textContent = `NEXT SECTOR 0${state.currentSector + 1} →`;
    }

    finalScore.textContent = state.score.toLocaleString();
    finalKills.textContent = String(state.kills);
    finalCrystals.textContent = `+${state.crystalsEarnedThisRun}`;
    finalPods.textContent = `x${state.maxComboMult} • ${state.podsRescued}`;
    endBankedDilithium.textContent = `◆ ${saveData.dilithium.toLocaleString()}`;

    endScreen.classList.add("visible");
  }

  // -------------------------------------------------------------------------
  // 11. TOUCH, MOUSE & KEYBOARD CONTROLS
  // -------------------------------------------------------------------------
  function isPlayablePhase() {
    return (
      state.phase === "waves" ||
      state.phase === "red_alert" ||
      state.phase === "boss" ||
      state.phase === "boss_dying"
    );
  }

  function getLogicalPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * logicalHeight,
    };
  }

  function updateShipTargetFromPointer(x, y) {
    state.pointerX = x;
    state.pointerY = y;
    state.ship.targetX = clamp(x, CONFIG.shipMarginX, LOGICAL_WIDTH - CONFIG.shipMarginX);
    state.ship.targetY = clamp(
      y - CONFIG.thumbOffsetY,
      CONFIG.shipMarginTop,
      logicalHeight - CONFIG.shipMarginBottom
    );
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (!isPlayablePhase() || !state.ship.alive || state.paused) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();

    state.activePointerId = event.pointerId;
    state.isTouching = true;
    state.hasFlownThisMission = true;
    state.slowMoRemaining = 0;

    startHint.classList.add("hidden");

    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch (_) {}
    }

    const pt = getLogicalPoint(event);
    updateShipTargetFromPointer(pt.x, pt.y);

    if (state.ship.fireCooldown <= 0) {
      firePhasers();
      state.ship.fireCooldown = getPhaserStats().cooldown;
    }

    updateAbilityDockUI();
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!state.isTouching || event.pointerId !== state.activePointerId) return;
    if (!isPlayablePhase() || !state.ship.alive || state.paused) return;
    event.preventDefault();
    const pt = getLogicalPoint(event);
    updateShipTargetFromPointer(pt.x, pt.y);
  });

  function handlePointerRelease(event) {
    if (!state.isTouching || event.pointerId !== state.activePointerId) return;
    state.isTouching = false;
    state.activePointerId = null;

    if (isPlayablePhase() && state.ship.alive && !state.paused) {
      state.slowMoRemaining = getTacticalStats().slowMoDur;
    }
    updateAbilityDockUI();
  }

  canvas.addEventListener("pointerup", handlePointerRelease);
  canvas.addEventListener("pointercancel", handlePointerRelease);
  canvas.addEventListener("lostpointercapture", handlePointerRelease);
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  // Full Desktop Keyboard Controls
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyP" || e.code === "Escape") {
      if (isPlayablePhase() && state.ship.alive) {
        e.preventDefault();
        togglePause();
      }
      return;
    }
    if (!isPlayablePhase() || !state.ship.alive || state.paused) return;

    if (e.code === "ArrowUp" || e.code === "KeyW") { keys.up = true; startHint.classList.add("hidden"); state.hasFlownThisMission = true; }
    else if (e.code === "ArrowDown" || e.code === "KeyS") { keys.down = true; startHint.classList.add("hidden"); state.hasFlownThisMission = true; }
    else if (e.code === "ArrowLeft" || e.code === "KeyA") { keys.left = true; startHint.classList.add("hidden"); state.hasFlownThisMission = true; }
    else if (e.code === "ArrowRight" || e.code === "KeyD") { keys.right = true; startHint.classList.add("hidden"); state.hasFlownThisMission = true; }
    else if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyJ" || e.code === "KeyZ") {
      keys.fire = true;
      startHint.classList.add("hidden");
      state.hasFlownThisMission = true;
    } else if (e.code === "Space") {
      e.preventDefault();
      launchTorpedo();
    } else if (e.code === "Digit1" || e.code === "KeyQ") {
      activateAbility("shield");
    } else if (e.code === "Digit2" || e.code === "KeyE") {
      activateAbility("emp");
    } else if (e.code === "Digit3" || e.code === "KeyR") {
      activateAbility("mega");
    } else if (e.code === "KeyF") {
      state.slowMoRemaining = getTacticalStats().slowMoDur;
      state.hasFlownThisMission = true;
      updateAbilityDockUI();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowUp" || e.code === "KeyW") keys.up = false;
    else if (e.code === "ArrowDown" || e.code === "KeyS") keys.down = false;
    else if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = false;
    else if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = false;
    else if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyJ" || e.code === "KeyZ") keys.fire = false;
  });

  // -------------------------------------------------------------------------
  // 12. ENTITY SPAWNERS (Enemies, Picard S2 Fleet, Asteroids, Powerups, 6 Bosses)
  // -------------------------------------------------------------------------
  function getEndlessScale() {
    if (!state.isEndless) return 1.0;
    return 1 + Math.max(0, state.endlessWaveNum - 1) * 0.1;
  }

  function spawnEnemy(evt) {
    const hpMult = getEndlessScale();
    state.totalEnemiesSpawned += 1;

    if (evt.kind === "scout" || evt.kind === "cloaker" || evt.kind === "reliant") {
      const isCloaker = evt.kind === "cloaker";
      const isReliant = evt.kind === "reliant";
      const baseHp = isReliant ? 6 : isCloaker ? 4 : 3;
      state.enemies.push({
        kind: evt.kind,
        x: evt.x,
        baseX: evt.x,
        y: -38,
        vx: evt.vx || 0,
        vy: isReliant ? 128 : isCloaker ? 122 : 132,
        pattern: evt.pattern || "sine",
        amp: evt.amp ?? 65,
        freq: evt.freq ?? 2.0,
        targetX: evt.targetX ?? evt.x,
        age: 0,
        cloakPhase: Math.random() * Math.PI * 2,
        opacity: 1,
        radius: isReliant ? 24 : 21,
        hp: Math.round(baseHp * hpMult),
        maxHp: Math.round(baseHp * hpMult),
        scoreValue: isReliant ? 280 : isCloaker ? 220 : 150,
        crystalCount: isReliant ? 3 : 2,
        fireTimer: randomRange(0.75, 1.4),
        hitFlash: 0,
      });
    } else if (evt.kind === "raider" || evt.kind === "borg" || evt.kind === "inquiry") {
      const isBorg = evt.kind === "borg";
      const isInquiry = evt.kind === "inquiry";
      const baseHp = isInquiry ? 13 : isBorg ? 10 : 7;
      state.enemies.push({
        kind: evt.kind,
        x: evt.x,
        baseX: evt.x,
        y: -48,
        vx: 0,
        vy: isInquiry ? 126 : isBorg ? 132 : 145,
        hoverY: evt.hoverY ?? 175,
        strafeAmp: evt.strafeAmp ?? 60,
        hoverTime: isInquiry ? 6.4 : isBorg ? 6.0 : 5.2,
        age: 0,
        opacity: 1,
        radius: isInquiry ? 30 : 28,
        hp: Math.round(baseHp * hpMult),
        maxHp: Math.round(baseHp * hpMult),
        scoreValue: isInquiry ? 520 : isBorg ? 450 : 350,
        crystalCount: isInquiry ? 4 : isBorg ? 4 : 3,
        fireTimer: randomRange(0.8, 1.4),
        hitFlash: 0,
      });
    }
  }

  function spawnAsteroid(evt, isFragment = false) {
    const scale = isFragment ? 0.56 : randomRange(0.88, 1.12);
    state.asteroids.push({
      x: evt.x,
      y: evt.y !== undefined ? evt.y : -44,
      vx: evt.vx ?? randomRange(-15, 15),
      vy: evt.vy ?? randomRange(78, 102),
      rot: Math.random() * Math.PI * 2,
      rotSpeed: randomRange(-1.8, 1.8),
      variant: Math.floor(Math.random() * SPRITES.asteroids.length),
      scale,
      isFragment,
      radius: Math.round(25 * scale),
      hp: isFragment ? 2 : 5,
      hitFlash: 0,
    });
  }

  function spawnRescuePod(x) {
    state.totalPodsSpawned += 1;
    state.pods.push({
      x: clamp(x, 65, LOGICAL_WIDTH - 65),
      y: -36,
      vy: 38,
      driftPhase: Math.random() * Math.PI * 2,
      progress: 0,
      beaming: false,
    });
  }

  function spawnPowerup(x, y) {
    const roll = Math.random();
    const kind = roll < 0.42 ? "overcharge" : roll < 0.74 ? "repair" : "tactical";
    state.powerups.push({
      x: clamp(x, 45, LOGICAL_WIDTH - 45),
      y,
      vy: 78,
      kind,
      age: 0,
      magnetized: false,
    });
  }

  function spawnSectorBoss(bossType) {
    const scale = getEndlessScale();
    const bossLabels = {
      shrike: "THE SHRIKE // PORTAL WARSHIP",
      borg_sphere: "BORG SPHERE // CUTTING BEAM",
      borg_cube: "BORG TACTICAL CUBE",
      stargazer: "USS STARGAZER // NCC-82893",
      excelsior_ii: "USS EXCELSIOR-II // NCC-42023",
      borg_supercube: "BORG QUEEN'S SUPERCUBE",
    };

    bossNameEl.textContent = bossLabels[bossType] || "HOSTILE FLAGSHIP";
    bossExtraEl.textContent = "";

    const baseHpMap = {
      shrike: 155,
      borg_sphere: 195,
      borg_cube: 235,
      stargazer: 280,
      excelsior_ii: 335,
      borg_supercube: 410,
    };

    const maxHp = Math.round((baseHpMap[bossType] || 180) * scale);
    const boss = {
      type: bossType,
      x: LOGICAL_WIDTH / 2,
      y: -115,
      targetY: bossType === "borg_supercube" ? 174 : 168,
      entered: false,
      age: 0,
      turretAngle: 0,
      hp: maxHp,
      maxHp,
      hitFlash: 0,
      shieldFlash: 0,
      attackIndex: 0,
      attackTimer: 1.15,
      chargeGlow: 0,
      phase2Triggered: false,
      dyingTimer: 0,
      deathBlastTimer: 0,
      generators: null,
    };

    if (bossType === "borg_cube" || bossType === "borg_supercube") {
      const genHp = Math.round((bossType === "borg_supercube" ? 42 : 28) * scale);
      const gx = bossType === "borg_supercube" ? 64 : 58;
      const gy = bossType === "borg_supercube" ? 54 : 46;
      boss.generators = [
        { ox: -gx, oy: -gy, hp: genHp, maxHp: genHp, alive: true, hitFlash: 0 },
        { ox: gx, oy: -gy, hp: genHp, maxHp: genHp, alive: true, hitFlash: 0 },
        { ox: -gx, oy: gy, hp: genHp, maxHp: genHp, alive: true, hitFlash: 0 },
        { ox: gx, oy: gy, hp: genHp, maxHp: genHp, alive: true, hitFlash: 0 },
      ];
    }

    state.boss = boss;
    bossBarWrap.classList.add("visible");
    updateBossHUD();

    if (!state.isEndless) {
      const sec = SECTORS[state.currentSector];
      if (sec && sec.bossComm) showComms(sec.bossComm);
    }
  }

  function spawnCrystals(x, y, count) {
    for (let i = 0; i < count; i++) {
      const angle = randomRange(0, Math.PI * 2);
      const popSpeed = randomRange(40, 115);
      state.crystals.push({
        x,
        y,
        vx: Math.cos(angle) * popSpeed,
        vy: Math.sin(angle) * popSpeed - 25,
        spin: Math.random() * Math.PI * 2,
        spinSpeed: randomRange(-4, 4),
        magnetized: false,
        age: 0,
      });
    }
  }

  function spawnExplosion(x, y, palette, count = 20, ringRadius = 46, shake = 0, playSound = false) {
    state.shockwaves.push({
      x,
      y,
      radius: 6,
      maxRadius: ringRadius,
      life: 1.0,
      color: palette[0],
    });

    for (let i = 0; i < count; i++) {
      const angle = randomRange(0, Math.PI * 2);
      const speed = randomRange(55, 250);
      addParticle({
        x: x + randomRange(-6, 6),
        y: y + randomRange(-6, 6),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: randomRange(2.0, 5.2),
        life: 1.0,
        decay: randomRange(1.6, 3.2),
        drag: 2.2,
        color: palette[i % palette.length],
      });
    }

    if (shake > 0) triggerShake(shake, 0.24);
    if (playSound) SFX.explosion(ringRadius >= 75);
  }

  function spawnHexRipple(x, y, color = "#7CE0F9", maxR = 46) {
    state.hexRipples.push({ x, y, radius: 16, maxRadius: maxR, life: 1.0, color });
  }

  function spawnHitSparks(x, y, color = "#F9E2AE") {
    for (let i = 0; i < 5; i++) {
      const angle = randomRange(0, Math.PI * 2);
      const speed = randomRange(45, 135);
      addParticle({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: randomRange(1.4, 2.8),
        life: 1.0,
        decay: randomRange(4.0, 6.2),
        drag: 3.0,
        color,
      });
    }
  }

  function spawnTransporterShimmer(x, y) {
    state.transportBeams.push({ x, y, life: 1.0 });
    for (let i = 0; i < 24; i++) {
      addParticle({
        x: x + randomRange(-18, 18),
        y: y + randomRange(-24, 24),
        vx: randomRange(-16, 16),
        vy: randomRange(-95, -25),
        radius: randomRange(1.5, 3.3),
        life: 1.0,
        decay: randomRange(1.5, 2.6),
        drag: 0.6,
        color: i % 3 === 0 ? "#F2EFE9" : "#7CE0F9",
      });
    }
  }

  function spawnFloatingText(x, y, text, color = "#F2EFE9") {
    state.floatingTexts.push({
      x: clamp(x, 70, LOGICAL_WIDTH - 70),
      y,
      text,
      color,
      life: 1.0,
    });
  }

  function addParticle(p) {
    if (state.particles.length >= CONFIG.maxParticles) state.particles.shift();
    state.particles.push(p);
  }

  function triggerShake(power, duration = 0.22) {
    state.shakePower = Math.max(state.shakePower, power);
    state.shakeTimer = Math.max(state.shakeTimer, duration);
  }

  // Combo helper
  function registerComboKill() {
    state.comboKills += 1;
    state.comboTimer = CONFIG.comboDecayTime;
    const prev = state.comboMult;
    const next =
      state.comboKills >= 18
        ? 5
        : state.comboKills >= 12
        ? 4
        : state.comboKills >= 7
        ? 3
        : state.comboKills >= 3
        ? 2
        : 1;
    state.comboMult = next;
    if (next > state.maxComboMult) state.maxComboMult = next;
    if (next > prev) {
      SFX.comboUp(next);
      spawnFloatingText(state.ship.x, state.ship.y - 54, `x${next} COMBO!`, "#F9E2AE");
    }
  }

  // -------------------------------------------------------------------------
  // 13. PHASERS (La Sirena, USS Titan-A, USS Enterprise-D), DAMAGE & THRUSTERS
  // -------------------------------------------------------------------------
  function firePhasers() {
    const { x, y, bank } = state.ship;
    const stats = getPhaserStats();
    const ship = getSelectedShip();
    const scaleX = 1 - Math.abs(bank) * 0.14;
    const speed = -CONFIG.phaserSpeed;
    const isOC = state.overchargeTimer > 0;

    SFX.phaser(ship);

    if (ship === "enterprise_d") {
      // USS Enterprise-D: Wide Galaxy-class saucer Type-X phaser array!
      const rimY = y - 26;
      if (stats.level <= 2) {
        state.phasers.push(
          { x: x - 10 * scaleX, y: y - 34, vx: -10, vy: speed * 1.05, length: 30, damage: stats.damage, oc: isOC },
          { x: x + 10 * scaleX, y: y - 34, vx: 10, vy: speed * 1.05, length: 30, damage: stats.damage, oc: isOC },
          { x: x - 28 * scaleX, y: rimY, vx: -58, vy: speed, length: 26, damage: stats.damage * 0.9, oc: isOC },
          { x: x + 28 * scaleX, y: rimY, vx: 58, vy: speed, length: 26, damage: stats.damage * 0.9, oc: isOC }
        );
      } else if (stats.level <= 4) {
        state.phasers.push(
          { x, y: y - 38, vx: 0, vy: speed * 1.08, length: 32, damage: stats.damage * 1.1, oc: isOC },
          { x: x - 16 * scaleX, y: y - 32, vx: -34, vy: speed * 1.04, length: 28, damage: stats.damage, oc: isOC },
          { x: x + 16 * scaleX, y: y - 32, vx: 34, vy: speed * 1.04, length: 28, damage: stats.damage, oc: isOC },
          { x: x - 32 * scaleX, y: rimY, vx: -92, vy: speed, length: 26, damage: stats.damage * 0.92, oc: isOC },
          { x: x + 32 * scaleX, y: rimY, vx: 92, vy: speed, length: 26, damage: stats.damage * 0.92, oc: isOC }
        );
      } else {
        // Lv 5 Enterprise-D: Full 6-beam Type-X Galaxy Saucer Arc!
        state.phasers.push(
          { x: x - 8 * scaleX, y: y - 38, vx: -12, vy: speed * 1.08, length: 32, damage: stats.damage * 1.05, oc: isOC },
          { x: x + 8 * scaleX, y: y - 38, vx: 12, vy: speed * 1.08, length: 32, damage: stats.damage * 1.05, oc: isOC },
          { x: x - 20 * scaleX, y: y - 30, vx: -52, vy: speed * 1.04, length: 28, damage: stats.damage, oc: isOC },
          { x: x + 20 * scaleX, y: y - 30, vx: 52, vy: speed * 1.04, length: 28, damage: stats.damage, oc: isOC },
          { x: x - 34 * scaleX, y: rimY, vx: -118, vy: speed, length: 26, damage: stats.damage * 0.9, oc: isOC },
          { x: x + 34 * scaleX, y: rimY, vx: 118, vy: speed, length: 26, damage: stats.damage * 0.9, oc: isOC }
        );
      }
    } else if (ship === "titan_a") {
      // USS Titan-A: Wide saucer phaser spread
      const rimY = y - 24;
      if (stats.level <= 2) {
        state.phasers.push(
          { x, y: y - 34, vx: 0, vy: speed * 1.04, length: 28, damage: stats.damage, oc: isOC },
          { x: x - 24 * scaleX, y: rimY, vx: -42, vy: speed, length: 26, damage: stats.damage * 0.9, oc: isOC },
          { x: x + 24 * scaleX, y: rimY, vx: 42, vy: speed, length: 26, damage: stats.damage * 0.9, oc: isOC }
        );
      } else if (stats.level <= 4) {
        state.phasers.push(
          { x: x - 10 * scaleX, y: y - 34, vx: -12, vy: speed * 1.05, length: 30, damage: stats.damage, oc: isOC },
          { x: x + 10 * scaleX, y: y - 34, vx: 12, vy: speed * 1.05, length: 30, damage: stats.damage, oc: isOC },
          { x: x - 26 * scaleX, y: rimY, vx: -72, vy: speed, length: 27, damage: stats.damage * 0.95, oc: isOC },
          { x: x + 26 * scaleX, y: rimY, vx: 72, vy: speed, length: 27, damage: stats.damage * 0.95, oc: isOC }
        );
      } else {
        state.phasers.push(
          { x, y: y - 36, vx: 0, vy: speed * 1.08, length: 32, damage: stats.damage * 1.1, oc: isOC },
          { x: x - 14 * scaleX, y: y - 30, vx: -36, vy: speed * 1.04, length: 28, damage: stats.damage, oc: isOC },
          { x: x + 14 * scaleX, y: y - 30, vx: 36, vy: speed * 1.04, length: 28, damage: stats.damage, oc: isOC },
          { x: x - 28 * scaleX, y: rimY, vx: -95, vy: speed, length: 26, damage: stats.damage * 0.9, oc: isOC },
          { x: x + 28 * scaleX, y: rimY, vx: 95, vy: speed, length: 26, damage: stats.damage * 0.9, oc: isOC }
        );
      }
    } else {
      // La Sirena: Twin forward prongs
      const prongX = 20 * scaleX;
      const emitterY = y - 38;
      if (stats.level <= 2) {
        state.phasers.push(
          { x: x - prongX, y: emitterY, vx: 0, vy: speed, length: 26, damage: stats.damage, oc: isOC },
          { x: x + prongX, y: emitterY, vx: 0, vy: speed, length: 26, damage: stats.damage, oc: isOC }
        );
      } else if (stats.level <= 4) {
        state.phasers.push(
          { x, y: y - 28, vx: 0, vy: speed * 1.05, length: 30, damage: stats.damage * 1.1, oc: isOC },
          { x: x - prongX, y: emitterY, vx: -52, vy: speed, length: 26, damage: stats.damage, oc: isOC },
          { x: x + prongX, y: emitterY, vx: 52, vy: speed, length: 26, damage: stats.damage, oc: isOC }
        );
      } else {
        state.phasers.push(
          { x: x - 9 * scaleX, y: y - 28, vx: 0, vy: speed * 1.06, length: 30, damage: stats.damage, oc: isOC },
          { x: x + 9 * scaleX, y: y - 28, vx: 0, vy: speed * 1.06, length: 30, damage: stats.damage, oc: isOC },
          { x: x - prongX, y: emitterY, vx: -80, vy: speed, length: 26, damage: stats.damage, oc: isOC },
          { x: x + prongX, y: emitterY, vx: 80, vy: speed, length: 26, damage: stats.damage, oc: isOC }
        );
      }
    }

    state.ship.muzzleFlash = 1.0;
  }

  function damagePlayer(amount) {
    if (!state.ship.alive || state.ship.invulnTimer > 0) return;

    // Shield Bubble absorbs hits without counting as hull damage!
    if (state.abilities.shieldTimer > 0) {
      SFX.shieldHit();
      haptic(15);
      spawnHexRipple(state.ship.x, state.ship.y, "#7CE0F9", 46);
      spawnHitSparks(state.ship.x, state.ship.y - 12, "#7CE0F9");
      return;
    }

    state.tookDamageThisRun = true;
    state.sinceLastDamage = 0;
    state.comboKills = 0;
    state.comboMult = 1;
    state.comboTimer = 0;

    state.ship.hp = Math.max(0, state.ship.hp - amount);
    state.ship.invulnTimer = state.ship.invulnDuration;
    state.damageFlash = 1.0;
    SFX.shieldHit();
    haptic([35, 20, 35]);
    triggerShake(8, 0.25);

    spawnHexRipple(
      state.ship.x,
      state.ship.y,
      state.ship.hp < state.ship.maxHp * 0.3 ? "#E85545" : "#7CE0F9",
      44
    );
    spawnExplosion(state.ship.x, state.ship.y, ["#7CE0F9", "#E85545", "#F2EFE9"], 12, 34, 0, false);

    if (state.ship.hp <= 0) {
      state.ship.alive = false;
      state.isTouching = false;
      state.abilities.megaTimer = 0;
      abilityDock.classList.remove("visible");
      torpedoBtn.classList.add("hidden");

      haptic([80, 40, 120]);
      spawnExplosion(
        state.ship.x,
        state.ship.y,
        ["#F39C73", "#E85545", "#F9E2AE", "#7CE0F9"],
        46,
        90,
        15,
        true
      );
      // State-driven end-screen delay (replaces setTimeout race condition!)
      state.endDelayTimer = 0.95;
      state.pendingVictory = false;
    }
  }

  function spawnThrusterParticles(simDt) {
    if (!state.ship.alive) return;
    const { x, y, bank, vy } = state.ship;
    const scaleX = 1 - Math.abs(bank) * 0.14;
    const ship = getSelectedShip();
    const spawnChance = Math.min(1, simDt * 92);
    if (Math.random() > spawnChance) return;

    const boost = vy < -40 ? 1.35 : 1.0;

    if (ship === "enterprise_d") {
      [-26 * scaleX, 26 * scaleX].forEach((offsetX) => {
        addParticle({
          x: x + offsetX + randomRange(-1.4, 1.4),
          y: y + 52,
          vx: -state.ship.vx * 0.06,
          vy: randomRange(175, 255) * boost,
          radius: randomRange(2.2, 4.0),
          life: 1.0,
          decay: randomRange(2.8, 4.2),
          drag: 0,
          color: Math.random() > 0.25 ? "#4DA6FF" : "#7CE0F9",
        });
      });
    } else if (ship === "titan_a") {
      [-23 * scaleX, 23 * scaleX].forEach((offsetX) => {
        addParticle({
          x: x + offsetX + randomRange(-1.4, 1.4),
          y: y + 43,
          vx: -state.ship.vx * 0.06,
          vy: randomRange(175, 255) * boost,
          radius: randomRange(2.1, 3.8),
          life: 1.0,
          decay: randomRange(2.8, 4.2),
          drag: 0,
          color: Math.random() > 0.25 ? "#4DA6FF" : "#7CE0F9",
        });
      });
    } else {
      [0, -18 * scaleX, 18 * scaleX].forEach((offsetX, idx) => {
        if (idx > 0 && Math.random() > 0.5) return;
        addParticle({
          x: x + offsetX + randomRange(-1.8, 1.8),
          y: y + (idx === 0 ? 31 : 37),
          vx: randomRange(-6, 6) - state.ship.vx * 0.08,
          vy: randomRange(170, 260) * boost,
          radius: idx === 0 ? randomRange(2.4, 4.2) : randomRange(1.5, 2.7),
          life: 1.0,
          decay: randomRange(3.0, 4.5),
          drag: 0,
          color: Math.random() > 0.25 ? "#7CE0F9" : "#F2EFE9",
        });
      });
    }
  }

  // -------------------------------------------------------------------------
  // 14. WAVE DIRECTOR, ENEMIES, ASTEROIDS & 6 SIGNATURE BOSSES
  // -------------------------------------------------------------------------
  function updateWaveDirector(simDt, rawDt) {
    if (state.waveBannerTimer > 0) {
      state.waveBannerTimer = Math.max(0, state.waveBannerTimer - rawDt);
      if (state.waveBannerTimer === 0) waveBanner.classList.remove("visible");
    }

    if (state.commsTimer > 0) {
      state.commsTimer = Math.max(0, state.commsTimer - rawDt);
      if (state.commsTimer === 0) commsBanner.classList.remove("visible");
    }

    if (state.phase === "waves") {
      const wave = state.isEndless
        ? state.endlessActiveWave
        : SECTORS[state.currentSector].waves[state.waveIndex];

      state.waveTime += simDt;

      while (
        state.waveEventCursor < wave.events.length &&
        state.waveTime >= wave.events[state.waveEventCursor].time
      ) {
        const evt = wave.events[state.waveEventCursor++];
        if (evt.kind === "pod") spawnRescuePod(evt.x);
        else if (evt.kind === "asteroid") spawnAsteroid(evt);
        else spawnEnemy(evt);
      }

      const allSpawned = state.waveEventCursor >= wave.events.length;
      if (allSpawned && state.enemies.length === 0) {
        state.waveClearDelay += simDt;
        if (state.waveClearDelay >= 0.95) {
          state.waveClearDelay = 0;

          if (state.isEndless) {
            // Endless wave cleared -> award Dilithium & check if Boss wave!
            saveData.dilithium += 4;
            state.crystalsEarnedThisRun += 4;
            persistSave();
            spawnFloatingText(LOGICAL_WIDTH / 2, 180, "WAVE CLEARED +4 ◆", "#F9E2AE");

            if (state.endlessWaveNum % 4 === 0) {
              const bIdx = Math.floor(state.endlessWaveNum / 4 - 1) % ENDLESS_CONFIG.bossOrder.length;
              const bType = ENDLESS_CONFIG.bossOrder[bIdx];
              state.phase = "red_alert";
              state.redAlertTimer = CONFIG.redAlertDuration;
              state.redAlertAlarmCooldown = 0;
              alertSubText.textContent = `ENDLESS BOSS WAVE ${state.endlessWaveNum} — ${bType.replace("_", " ").toUpperCase()}`;
              waveBanner.classList.remove("visible");
              redAlertBanner.classList.add("visible");
              SFX.setMusicMode("boss");
            } else {
              state.endlessWaveNum += 1;
              if (state.endlessWaveNum > saveData.endlessBestWave) {
                saveData.endlessBestWave = state.endlessWaveNum;
                persistSave();
              }
              hudSectorTag.textContent = `W-${String(state.endlessWaveNum).padStart(2, "0")}`;
              state.endlessActiveWave = generateEndlessWave(state.endlessWaveNum);
              state.waveTime = 0;
              state.waveEventCursor = 0;
              showWaveBanner(state.endlessActiveWave.kicker, state.endlessActiveWave.title);
            }
          } else {
            const sec = SECTORS[state.currentSector];
            state.waveIndex += 1;

            if (state.waveIndex < sec.waves.length) {
              state.waveTime = 0;
              state.waveEventCursor = 0;
              const nextWave = sec.waves[state.waveIndex];
              showWaveBanner(nextWave.kicker, nextWave.title);
              if (nextWave.comm) showComms(nextWave.comm);
            } else {
              state.phase = "red_alert";
              state.redAlertTimer = CONFIG.redAlertDuration;
              state.redAlertAlarmCooldown = 0;
              alertSubText.textContent = sec.alertText;
              waveBanner.classList.remove("visible");
              redAlertBanner.classList.add("visible");
              SFX.setMusicMode("boss");
            }
          }
        }
      }
    } else if (state.phase === "red_alert") {
      state.redAlertTimer = Math.max(0, state.redAlertTimer - rawDt);
      state.redAlertPulse += rawDt * 7;
      state.redAlertAlarmCooldown -= rawDt;
      if (state.redAlertAlarmCooldown <= 0) {
        SFX.redAlertPulse();
        state.redAlertAlarmCooldown = 0.72;
      }

      if (state.redAlertTimer <= 0) {
        redAlertBanner.classList.remove("visible");
        state.phase = "boss";
        if (state.isEndless) {
          const bIdx = Math.floor(state.endlessWaveNum / 4 - 1) % ENDLESS_CONFIG.bossOrder.length;
          spawnSectorBoss(ENDLESS_CONFIG.bossOrder[bIdx]);
        } else {
          spawnSectorBoss(SECTORS[state.currentSector].bossType);
        }
      }
    }
  }

  function updateEnemies(simDt) {
    const hitR = getSelectedShip() === "la_sirena" ? 12.5 : CONFIG.shipHitRadius;

    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      e.age += simDt;
      e.hitFlash = Math.max(0, e.hitFlash - simDt * 8);

      if (e.kind === "cloaker") {
        const cycle = Math.sin(e.age * 2.1 + e.cloakPhase);
        e.opacity = cycle < -0.15 ? 0.16 : lerp(0.2, 1.0, clamp((cycle + 0.15) / 0.55, 0, 1));
      }

      if (e.kind === "scout" || e.kind === "cloaker" || e.kind === "reliant") {
        if (e.pattern === "sine") {
          e.y += e.vy * simDt;
          e.x = clamp(e.baseX + Math.sin(e.age * e.freq) * e.amp, 28, LOGICAL_WIDTH - 28);
        } else if (e.pattern === "v_swoop") {
          e.y += (e.vy + 22) * simDt;
          e.x += (e.targetX - e.x) * Math.min(1, simDt * 1.45);
        } else if (e.pattern === "cross") {
          e.x += e.vx * simDt;
          e.y += (e.vy + 15) * simDt;
        }
      } else if (e.kind === "raider" || e.kind === "borg" || e.kind === "inquiry") {
        if (e.y < e.hoverY) {
          e.y += e.vy * simDt;
        } else if (e.hoverTime > 0) {
          e.hoverTime -= simDt;
          e.x = clamp(e.baseX + Math.sin(e.age * 1.8) * e.strafeAmp, 42, LOGICAL_WIDTH - 42);
        } else {
          e.y += (e.vy + 54) * simDt;
        }
      }

      // Enemy Weapons
      if (e.y > 24 && e.y < logicalHeight - 160 && state.ship.alive && e.opacity > 0.55) {
        e.fireTimer -= simDt;
        if (e.fireTimer <= 0) {
          if (e.kind === "scout") {
            fireEnemyShot(e.x, e.y + 18, 0, 290, "romulan");
            e.fireTimer = randomRange(1.5, 2.2);
          } else if (e.kind === "cloaker") {
            fireEnemyShot(e.x - 10, e.y + 18, -22, 305, "cloaker");
            fireEnemyShot(e.x + 10, e.y + 18, 22, 305, "cloaker");
            e.fireTimer = randomRange(1.45, 2.05);
          } else if (e.kind === "reliant") {
            // Picard S2 Reliant-class Frigate: Twin Starfleet amber phaser bolts
            const angle = Math.atan2(state.ship.y - e.y, state.ship.x - e.x);
            [-12, 12].forEach((ox) => {
              fireEnemyShot(e.x + ox, e.y + 20, Math.cos(angle) * 295, Math.sin(angle) * 295, "starfleet");
            });
            e.fireTimer = randomRange(1.4, 2.0);
          } else if (e.kind === "raider") {
            const angle = Math.atan2(state.ship.y - e.y, state.ship.x - e.x);
            [-0.18, 0.18].forEach((offset) => {
              fireEnemyShot(e.x, e.y + 22, Math.cos(angle + offset) * 265, Math.sin(angle + offset) * 265, "syndicate");
            });
            e.fireTimer = randomRange(1.6, 2.25);
          } else if (e.kind === "borg") {
            const angle = Math.atan2(state.ship.y - e.y, state.ship.x - e.x);
            [-0.22, 0, 0.22].forEach((offset) => {
              fireEnemyShot(e.x, e.y + 22, Math.cos(angle + offset) * 278, Math.sin(angle + offset) * 278, "borg");
            });
            e.fireTimer = randomRange(1.5, 2.1);
          } else if (e.kind === "inquiry") {
            // Picard S2 Inquiry-class Battlecruiser: Heavy 3-shot Starfleet spread + center photon
            const angle = Math.atan2(state.ship.y - e.y, state.ship.x - e.x);
            [-0.25, 0, 0.25].forEach((offset, idx) => {
              fireEnemyShot(
                e.x,
                e.y + 26,
                Math.cos(angle + offset) * (idx === 1 ? 315 : 275),
                Math.sin(angle + offset) * (idx === 1 ? 315 : 275),
                idx === 1 ? "shrike" : "starfleet"
              );
            });
            e.fireTimer = randomRange(1.55, 2.15);
          }
        }
      }

      if (state.ship.alive && dist(state.ship.x, state.ship.y, e.x, e.y) < e.radius + hitR) {
        damagePlayer(24);
        destroyEnemy(i, state.abilities.shieldTimer > 0);
        continue;
      }

      if (e.y > logicalHeight + 70 || e.x < -80 || e.x > LOGICAL_WIDTH + 80) {
        state.enemies.splice(i, 1);
      }
    }
  }

  function destroyEnemy(index, awardScore = true) {
    const e = state.enemies[index];
    if (!e) return;

    const palette =
      e.kind === "borg"
        ? ["#48ff8d", "#7CE0F9", "#F2EFE9"]
        : e.kind === "cloaker"
        ? ["#7CE0F9", "#4DA6FF", "#F2EFE9"]
        : e.kind === "reliant" || e.kind === "inquiry"
        ? ["#4DA6FF", "#F39C73", "#F9E2AE", "#F2EFE9"]
        : e.kind === "scout"
        ? ["#52ff8f", "#F9E2AE", "#F39C73", "#F2EFE9"]
        : ["#E85545", "#F39C73", "#F9E2AE", "#F2EFE9"];

    const heavy = e.kind === "raider" || e.kind === "borg" || e.kind === "inquiry";
    spawnExplosion(
      e.x,
      e.y,
      palette,
      heavy ? 28 : 18,
      heavy ? 58 : 42,
      heavy ? 5 : 2.5,
      true
    );

    if (awardScore) {
      registerComboKill();
      const pts = Math.round(e.scoreValue * state.comboMult);
      state.score += pts;
      state.kills += 1;
      spawnCrystals(e.x, e.y, e.crystalCount);
      spawnFloatingText(
        e.x,
        e.y - 10,
        state.comboMult > 1 ? `+${pts} (x${state.comboMult})` : `+${pts}`,
        "#F9E2AE"
      );

      // Torpedo or In-Flight Power-Up drops
      const dropRoll = Math.random();
      const torpChance = heavy ? 0.14 : 0.06;
      const pwrChance = heavy ? 0.14 : 0.05;
      if (dropRoll < torpChance) {
        spawnTorpedoPickup(e.x, e.y);
      } else if (dropRoll < torpChance + pwrChance) {
        spawnPowerup(e.x, e.y);
      }
    }

    state.enemies.splice(index, 1);
  }

  function updateAsteroids(simDt) {
    const hitR = getSelectedShip() === "la_sirena" ? 12.5 : CONFIG.shipHitRadius;
    for (let i = state.asteroids.length - 1; i >= 0; i--) {
      const a = state.asteroids[i];
      a.x += a.vx * simDt;
      a.y += a.vy * simDt;
      a.rot += a.rotSpeed * simDt;
      a.hitFlash = Math.max(0, a.hitFlash - simDt * 8);

      if (state.ship.alive && dist(state.ship.x, state.ship.y, a.x, a.y) < a.radius + hitR) {
        damagePlayer(a.isFragment ? 12 : 20);
        destroyAsteroid(i, false);
        continue;
      }

      if (a.y > logicalHeight + 60 || a.x < -70 || a.x > LOGICAL_WIDTH + 70) {
        state.asteroids.splice(i, 1);
      }
    }
  }

  function destroyAsteroid(index, allowSplit = true) {
    const a = state.asteroids[index];
    if (!a) return;
    spawnExplosion(a.x, a.y, ["#F39C73", "#9c7e6e", "#F9E2AE"], a.isFragment ? 10 : 18, a.isFragment ? 28 : 42, 3, true);
    state.score += a.isFragment ? 50 : 90;
    if (Math.random() < 0.65) spawnCrystals(a.x, a.y, 1);
    spawnFloatingText(a.x, a.y - 8, a.isFragment ? "+50" : "+90", "#F39C73");

    // Large asteroids split into 2 smaller fast fragments!
    if (allowSplit && !a.isFragment && a.y < logicalHeight - 180) {
      spawnAsteroid({ x: a.x - 10, y: a.y, vx: a.vx - 52, vy: a.vy + 26 }, true);
      spawnAsteroid({ x: a.x + 10, y: a.y, vx: a.vx + 52, vy: a.vy + 26 }, true);
    }

    state.asteroids.splice(index, 1);
  }

  // Boss damage routing (handles Borg Cube & Supercube 4 destructible nodes!)
  function damageBossCoreOrGenerators(amount, hitX, hitY, isArea = false) {
    const b = state.boss;
    if (!b || state.phase !== "boss" || !b.entered) return false;

    if (b.generators) {
      let hitGenerator = false;
      for (const gen of b.generators) {
        if (!gen.alive) continue;
        const gx = b.x + gen.ox;
        const gy = b.y + gen.oy;
        if (isArea || dist(hitX, hitY, gx, gy) < 28) {
          gen.hp -= isArea ? amount * 0.6 : amount;
          gen.hitFlash = 1.0;
          hitGenerator = true;
          spawnHitSparks(gx, gy, "#48ff8d");
          if (gen.hp <= 0) {
            gen.alive = false;
            spawnExplosion(gx, gy, ["#48ff8d", "#7CE0F9", "#F2EFE9"], 24, 52, 6, true);
            const remaining = b.generators.filter((g) => g.alive).length;
            spawnFloatingText(
              gx,
              gy - 10,
              remaining === 0 ? "SHIELD DOWN! HIT CORE!" : "NODE DESTROYED!",
              "#48ff8d"
            );
            if (remaining === 0) {
              spawnExplosion(b.x, b.y, ["#48ff8d", "#F2EFE9"], 38, 125, 10, true);
            }
          }
          if (!isArea) break;
        }
      }

      if (hitGenerator && !isArea) {
        updateBossHUD();
        return true;
      }

      if (isArea || (Math.abs(hitX - b.x) < 84 && Math.abs(hitY - b.y) < 70)) {
        const activeGens = b.generators.filter((g) => g.alive).length;
        if (activeGens > 0) {
          b.hp = Math.max(1, b.hp - amount * 0.16);
          b.shieldFlash = 1.0;
          spawnHitSparks(hitX, hitY, "#48ff8d");
        } else {
          b.hp = Math.max(0, b.hp - amount);
          b.hitFlash = 1.0;
          spawnHitSparks(hitX, hitY, "#F9E2AE");
        }
        checkBossDeath();
        updateBossHUD();
        return true;
      }
      return false;
    }

    const rx = b.type === "borg_sphere" ? 68 : b.type === "shrike" ? 84 : 74;
    const ry = b.type === "borg_sphere" ? 68 : b.type === "shrike" ? 48 : 66;
    if (isArea || (Math.abs(hitX - b.x) < rx && Math.abs(hitY - b.y) < ry)) {
      b.hp = Math.max(0, b.hp - amount);
      b.hitFlash = 1.0;
      const sparkColor =
        b.type === "borg_sphere" ? "#48ff8d" : b.type === "shrike" ? "#F39C73" : "#7CE0F9";
      spawnHitSparks(hitX, hitY, sparkColor);
      checkBossDeath();
      updateBossHUD();
      return true;
    }
    return false;
  }

  function checkBossDeath() {
    const b = state.boss;
    if (!b || b.hp > 0) return;
    state.phase = "boss_dying";
    b.dyingTimer = 1.55;
    b.deathBlastTimer = 0;
    state.enemyBullets = [];
    state.bossBeams = [];
    state.portalRifts = [];
    haptic([60, 40, 80, 40, 120]);
  }

  // Spawn telegraphed Boss Beam (Cutting Beam / Saucer Sweep / Transwarp Conduit)
  function spawnBossBeam(opts) {
    state.bossBeams.push({
      x: opts.x,
      y: opts.y,
      angle: opts.angle, // radians, Math.PI/2 is straight down
      sweepSpeed: opts.sweepSpeed || 0,
      width: opts.width || 24,
      color: opts.color || "#48ff8d",
      telegraph: opts.telegraph || 0.85,
      active: opts.active || 1.15,
      followBoss: Boolean(opts.followBoss),
      ox: opts.ox || 0,
      oy: opts.oy || 0,
      firedSound: false,
    });
  }

  // Spawn Shrike Subspace Portal Rift
  function spawnPortalRift(x, y) {
    SFX.portalRift();
    state.portalRifts.push({
      x: clamp(x, 42, LOGICAL_WIDTH - 42),
      y: clamp(y, 180, logicalHeight - 180),
      timer: 0.72,
      fired: false,
      life: 1.55,
    });
  }

  function updateBossSpecials(simDt) {
    const hitR = getSelectedShip() === "la_sirena" ? 12.5 : CONFIG.shipHitRadius;

    // 1) Shrike Subspace Portal Rifts
    for (let i = state.portalRifts.length - 1; i >= 0; i--) {
      const r = state.portalRifts[i];
      r.life -= simDt;
      r.timer -= simDt;
      if (!r.fired && r.timer <= 0 && state.ship.alive) {
        r.fired = true;
        const ang = Math.atan2(state.ship.y - r.y, state.ship.x - r.x);
        [-0.22, 0, 0.22].forEach((d) => {
          fireEnemyShot(r.x, r.y, Math.cos(ang + d) * 290, Math.sin(ang + d) * 290, "shrike");
        });
        spawnExplosion(r.x, r.y, ["#E85545", "#c85cff", "#F9E2AE"], 14, 38, 3, false);
      }
      if (r.life <= 0) state.portalRifts.splice(i, 1);
    }

    // 2) Boss Telegraphed Sweeping / Conduit Beams
    for (let i = state.bossBeams.length - 1; i >= 0; i--) {
      const bm = state.bossBeams[i];
      if (bm.followBoss && state.boss) {
        bm.x = state.boss.x + bm.ox;
        bm.y = state.boss.y + bm.oy;
      }

      if (bm.telegraph > 0) {
        bm.telegraph -= simDt;
      } else {
        if (!bm.firedSound) {
          bm.firedSound = true;
          SFX.cuttingBeam();
          triggerShake(5, 0.28);
        }
        bm.active -= simDt;
        bm.angle += bm.sweepSpeed * simDt;

        // Beam collision with player ship (distance from point to ray)
        if (state.ship.alive) {
          const dx = Math.cos(bm.angle);
          const dy = Math.sin(bm.angle);
          const px = state.ship.x - bm.x;
          const py = state.ship.y - bm.y;
          const proj = px * dx + py * dy;
          if (proj > 0) {
            const perp = Math.abs(px * dy - py * dx);
            if (perp < bm.width * 0.5 + hitR) {
              damagePlayer(20);
            }
          }
        }
      }

      if (bm.active <= 0) state.bossBeams.splice(i, 1);
    }
  }

  function updateBoss(simDt, rawDt) {
    const boss = state.boss;
    if (!boss) return;

    boss.age += simDt;
    boss.hitFlash = Math.max(0, boss.hitFlash - rawDt * 9);
    boss.chargeGlow = Math.max(0, boss.chargeGlow - simDt * 2.2);
    if (boss.shieldFlash) boss.shieldFlash = Math.max(0, boss.shieldFlash - rawDt * 6);
    if (boss.generators) {
      boss.generators.forEach((g) => {
        g.hitFlash = Math.max(0, g.hitFlash - rawDt * 8);
      });
    }

    if (state.phase === "boss_dying") {
      boss.dyingTimer -= rawDt;
      boss.deathBlastTimer -= rawDt;

      if (boss.deathBlastTimer <= 0) {
        boss.deathBlastTimer = 0.16;
        const pal =
          boss.type === "shrike"
            ? ["#E85545", "#F39C73", "#F9E2AE", "#F2EFE9"]
            : boss.type === "stargazer" || boss.type === "excelsior_ii"
            ? ["#4DA6FF", "#7CE0F9", "#F39C73", "#F2EFE9"]
            : ["#48ff8d", "#7CE0F9", "#F9E2AE", "#F2EFE9"];
        spawnExplosion(
          boss.x + randomRange(-70, 70),
          boss.y + randomRange(-44, 44),
          pal,
          18,
          56,
          6,
          true
        );
      }

      if (boss.dyingTimer <= 0) {
        const finalPal =
          boss.type === "shrike"
            ? ["#F2EFE9", "#F39C73", "#E85545", "#F9E2AE"]
            : ["#F2EFE9", "#48ff8d", "#7CE0F9", "#F9E2AE"];
        spawnExplosion(boss.x, boss.y, finalPal, 75, 165, 16, true);
        spawnCrystals(boss.x, boss.y, 16);
        state.score += Math.round((2500 + (state.isEndless ? state.endlessWaveNum * 300 : state.currentSector * 600)) * state.comboMult);
        state.kills += 1;
        spawnFloatingText(boss.x, boss.y, "BOSS NEUTRALIZED!", "#F9E2AE");
        state.boss = null;
        bossBarWrap.classList.remove("visible");

        if (state.isEndless) {
          // Endless Mode continues seamlessly into next wave!
          saveData.dilithium += 15;
          state.crystalsEarnedThisRun += 15;
          persistSave();
          spawnFloatingText(LOGICAL_WIDTH / 2, 220, "BOSS BONUS +15 ◆", "#F9E2AE");
          state.endlessWaveNum += 1;
          if (state.endlessWaveNum > saveData.endlessBestWave) {
            saveData.endlessBestWave = state.endlessWaveNum;
            persistSave();
          }
          hudSectorTag.textContent = `W-${String(state.endlessWaveNum).padStart(2, "0")}`;
          state.endlessActiveWave = generateEndlessWave(state.endlessWaveNum);
          state.phase = "waves";
          state.waveTime = 0;
          state.waveEventCursor = 0;
          SFX.setMusicMode("battle");
          showWaveBanner(state.endlessActiveWave.kicker, state.endlessActiveWave.title);
        } else {
          // Campaign Victory: Warp-out flourish + state-driven end delay!
          state.warpTimer = 1.25;
          state.warpMode = "out";
          SFX.warpJump();
          state.endDelayTimer = 1.3;
          state.pendingVictory = true;
        }
      }
      return;
    }

    if (!boss.entered) {
      boss.y += (boss.targetY - boss.y) * Math.min(1, simDt * 2.8);
      if (Math.abs(boss.y - boss.targetY) < 2) {
        boss.y = boss.targetY;
        boss.entered = true;
      }
      return;
    }

    const phase2 =
      boss.hp < boss.maxHp * 0.5 ||
      (boss.generators && boss.generators.every((g) => !g.alive));

    if (phase2 && !boss.phase2Triggered) {
      boss.phase2Triggered = true;
      spawnFloatingText(boss.x, boss.y + 42, "PHASE 2 // OVERDRIVE!", "#E85545");
      triggerShake(7, 0.3);
      if (!state.isEndless) {
        const sec = SECTORS[state.currentSector];
        if (sec && sec.phase2Comm) showComms(sec.phase2Comm);
      }
    }

    const isCube = boss.type === "borg_cube" || boss.type === "borg_supercube";
    const sweepSpeed = isCube ? 0.52 : phase2 ? 1.18 : 0.85;
    const sweepAmp = isCube ? 72 : 106;
    boss.x = LOGICAL_WIDTH / 2 + Math.sin(boss.age * sweepSpeed) * sweepAmp;
    boss.y = boss.targetY + Math.sin(boss.age * 1.7) * 12;

    if (boss.type === "borg_sphere") {
      boss.turretAngle += simDt * (phase2 ? 1.45 : 0.95);
    }

    boss.attackTimer -= simDt;
    if (boss.attackTimer <= 0.38 && boss.chargeGlow <= 0.1) boss.chargeGlow = 1.0;

    if (boss.attackTimer <= 0 && state.ship.alive) {
      const pat = boss.attackIndex % (phase2 ? 4 : 3);
      boss.attackIndex += 1;

      if (boss.type === "shrike") {
        if (pat === 0) {
          [-56, 56].forEach((ox) => {
            fireEnemyShot(boss.x + ox, boss.y + 42, 0, 320, "shrike");
            fireEnemyShot(boss.x + ox, boss.y + 28, ox * 0.45, 295, "shrike");
          });
          boss.attackTimer = phase2 ? 1.1 : 1.45;
        } else if (pat === 1) {
          const shots = phase2 ? 7 : 5;
          for (let s = 0; s < shots; s++) {
            const t = s / (shots - 1) - 0.5;
            const ang = Math.PI / 2 + t * (phase2 ? 1.28 : 1.05);
            fireEnemyShot(boss.x, boss.y + 38, Math.cos(ang) * 265, Math.sin(ang) * 265, "shrike");
          }
          boss.attackTimer = phase2 ? 1.3 : 1.7;
        } else if (pat === 2) {
          const base = Math.atan2(state.ship.y - (boss.y + 34), state.ship.x - boss.x);
          [-0.22, 0, 0.22].forEach((d) => {
            fireEnemyShot(boss.x, boss.y + 34, Math.cos(base + d) * 305, Math.sin(base + d) * 305, "shrike");
          });
          boss.attackTimer = phase2 ? 1.15 : 1.5;
        } else {
          // Phase 2 Signature: Shrike Subspace Portal Weapon!
          const flankX = state.ship.x > LOGICAL_WIDTH / 2 ? 56 : LOGICAL_WIDTH - 56;
          spawnPortalRift(flankX, clamp(state.ship.y - 120, 220, logicalHeight - 240));
          boss.attackTimer = 1.65;
        }
      } else if (boss.type === "borg_sphere") {
        if (pat === 0 || pat === 2) {
          for (let t = 0; t < 4; t++) {
            const ang = boss.turretAngle + (t * Math.PI) / 2;
            const tx = boss.x + Math.cos(ang) * 58;
            const ty = boss.y + Math.sin(ang) * 58;
            const aim = pat === 0 ? ang : Math.atan2(state.ship.y - ty, state.ship.x - tx);
            fireEnemyShot(tx, ty, Math.cos(aim) * 270, Math.sin(aim) * 270, "borg");
          }
          boss.attackTimer = phase2 ? 0.95 : 1.25;
        } else if (pat === 1) {
          const shots = phase2 ? 8 : 6;
          for (let s = 0; s < shots; s++) {
            const ang = boss.turretAngle + (s / shots) * Math.PI * 2;
            fireEnemyShot(boss.x, boss.y, Math.cos(ang) * 238, Math.sin(ang) * 238, "borg");
          }
          boss.attackTimer = phase2 ? 1.25 : 1.6;
        } else {
          // Phase 2 Signature: Sweeping Borg Cutting Beam!
          const dir = Math.random() < 0.5 ? 1 : -1;
          spawnBossBeam({
            x: boss.x,
            y: boss.y + 30,
            angle: Math.PI / 2 - dir * 0.48,
            sweepSpeed: dir * 0.72,
            width: 20,
            color: "#48ff8d",
            telegraph: 0.85,
            active: 1.25,
            followBoss: true,
            oy: 30,
          });
          boss.attackTimer = 2.25;
        }
      } else if (boss.type === "borg_cube") {
        const aliveGens = boss.generators.filter((g) => g.alive);
        if (pat === 0 && aliveGens.length > 0) {
          aliveGens.forEach((g) => {
            const gx = boss.x + g.ox;
            const gy = boss.y + g.oy;
            const ang = Math.atan2(state.ship.y - gy, state.ship.x - gx);
            fireEnemyShot(gx, gy, Math.cos(ang) * 275, Math.sin(ang) * 275, "borg");
          });
          boss.attackTimer = 1.25;
        } else if (pat === 1) {
          const shots = phase2 ? 7 : 5;
          for (let s = 0; s < shots; s++) {
            const t = s / (shots - 1) - 0.5;
            const ang = Math.PI / 2 + t * 1.15;
            fireEnemyShot(boss.x, boss.y + 44, Math.cos(ang) * 268, Math.sin(ang) * 268, "borg");
          }
          boss.attackTimer = 1.4;
        } else if (pat === 2) {
          [-45, 0, 45].forEach((ox) => {
            fireEnemyShot(boss.x + ox, boss.y + 52, 0, 315, "borg");
          });
          boss.attackTimer = 1.15;
        } else {
          // Phase 2 Signature: Twin Cutting Beams + Borg Drone Escort
          [-50, 50].forEach((ox) => {
            spawnBossBeam({
              x: boss.x + ox,
              y: boss.y + 48,
              angle: Math.PI / 2,
              sweepSpeed: 0,
              width: 18,
              color: "#48ff8d",
              telegraph: 0.85,
              active: 1.05,
              followBoss: true,
              ox,
              oy: 48,
            });
          });
          if (state.enemies.length < 2) {
            spawnEnemy({ kind: "borg", x: boss.x < LOGICAL_WIDTH / 2 ? 340 : 110, hoverY: 230, strafeAmp: 45 });
          }
          boss.attackTimer = 2.3;
        }
      } else if (boss.type === "stargazer") {
        // Sector 04 Boss: USS Stargazer (4-Nacelle Sagan-class!)
        if (pat === 0) {
          // 4-nacelle synchronized blue-green plasma volley
          [-64, -36, 36, 64].forEach((ox) => {
            fireEnemyShot(boss.x + ox, boss.y + 18, ox * 0.55, 310, "starfleet");
          });
          boss.attackTimer = phase2 ? 1.05 : 1.35;
        } else if (pat === 1) {
          // Saucer phaser fan
          const shots = phase2 ? 7 : 5;
          for (let s = 0; s < shots; s++) {
            const t = s / (shots - 1) - 0.5;
            const ang = Math.PI / 2 + t * 1.18;
            fireEnemyShot(boss.x, boss.y + 56, Math.cos(ang) * 280, Math.sin(ang) * 280, "borg");
          }
          boss.attackTimer = phase2 ? 1.25 : 1.55;
        } else if (pat === 2) {
          const base = Math.atan2(state.ship.y - (boss.y + 54), state.ship.x - boss.x);
          [-0.2, 0, 0.2].forEach((d) => {
            fireEnemyShot(boss.x, boss.y + 54, Math.cos(base + d) * 320, Math.sin(base + d) * 320, "starfleet");
          });
          boss.attackTimer = 1.2;
        } else {
          // Phase 2 Signature: Sweeping Saucer Phaser Arc!
          const dir = Math.random() < 0.5 ? 1 : -1;
          spawnBossBeam({
            x: boss.x,
            y: boss.y + 54,
            angle: Math.PI / 2 - dir * 0.55,
            sweepSpeed: dir * 0.85,
            width: 22,
            color: "#F39C73",
            telegraph: 0.85,
            active: 1.25,
            followBoss: true,
            oy: 54,
          });
          boss.attackTimer = 2.25;
        }
      } else if (boss.type === "excelsior_ii") {
        // Sector 05 Boss: Assimilated USS Excelsior-II (Frontier Day)
        if (pat === 0) {
          const shots = phase2 ? 8 : 6;
          for (let s = 0; s < shots; s++) {
            const t = s / (shots - 1) - 0.5;
            const ang = Math.PI / 2 + t * 1.3;
            fireEnemyShot(boss.x, boss.y + 58, Math.cos(ang) * 285, Math.sin(ang) * 285, "starfleet");
          }
          boss.attackTimer = phase2 ? 1.15 : 1.45;
        } else if (pat === 1) {
          // Twin heavy nacelle + saucer aimed burst
          const base = Math.atan2(state.ship.y - (boss.y + 50), state.ship.x - boss.x);
          [-0.28, -0.09, 0.09, 0.28].forEach((d) => {
            fireEnemyShot(boss.x, boss.y + 50, Math.cos(base + d) * 315, Math.sin(base + d) * 315, "shrike");
          });
          boss.attackTimer = 1.3;
        } else if (pat === 2) {
          [-54, -22, 22, 54].forEach((ox) => {
            fireEnemyShot(boss.x + ox, boss.y + 38, 0, 330, "borg");
          });
          boss.attackTimer = 1.1;
        } else {
          // Phase 2 Signature: Twin Converging Fleet Formation Beams + Reliant Escort!
          [-44, 44].forEach((ox) => {
            spawnBossBeam({
              x: boss.x + ox,
              y: boss.y + 46,
              angle: Math.PI / 2 + (ox < 0 ? 0.14 : -0.14),
              sweepSpeed: ox < 0 ? -0.35 : 0.35,
              width: 18,
              color: "#7CE0F9",
              telegraph: 0.85,
              active: 1.15,
              followBoss: true,
              ox,
              oy: 46,
            });
          });
          if (state.enemies.length < 2) {
            spawnEnemy({ kind: "reliant", x: 100, pattern: "sine", amp: 60, freq: 2.2 });
            spawnEnemy({ kind: "reliant", x: 350, pattern: "sine", amp: -60, freq: 2.2 });
          }
          boss.attackTimer = 2.4;
        }
      } else {
        // Sector 06 Final Boss: Borg Queen's Supercube!
        const aliveGens = boss.generators.filter((g) => g.alive);
        if (pat === 0 && aliveGens.length > 0) {
          aliveGens.forEach((g) => {
            const gx = boss.x + g.ox;
            const gy = boss.y + g.oy;
            const ang = Math.atan2(state.ship.y - gy, state.ship.x - gx);
            [-0.14, 0.14].forEach((d) => {
              fireEnemyShot(gx, gy, Math.cos(ang + d) * 290, Math.sin(ang + d) * 290, "borg");
            });
          });
          boss.attackTimer = 1.3;
        } else if (pat === 1) {
          // Expanding Borg plasma ring
          const shots = phase2 ? 11 : 8;
          for (let s = 0; s < shots; s++) {
            const ang = boss.age * 1.1 + (s / shots) * Math.PI * 2;
            fireEnemyShot(boss.x, boss.y, Math.cos(ang) * 250, Math.sin(ang) * 250, "borg");
          }
          boss.attackTimer = phase2 ? 1.25 : 1.55;
        } else if (pat === 2) {
          const shots = phase2 ? 7 : 5;
          for (let s = 0; s < shots; s++) {
            const t = s / (shots - 1) - 0.5;
            const ang = Math.PI / 2 + t * 1.25;
            fireEnemyShot(boss.x, boss.y + 56, Math.cos(ang) * 295, Math.sin(ang) * 295, "borg");
          }
          boss.attackTimer = 1.25;
        } else {
          // Phase 2 Signature: Massive Central Transwarp Conduit Mega-Beam + Escorts!
          spawnBossBeam({
            x: boss.x,
            y: boss.y + 20,
            angle: Math.PI / 2,
            sweepSpeed: 0,
            width: 54,
            color: "#48ff8d",
            telegraph: 0.95,
            active: 1.4,
            followBoss: true,
            oy: 20,
          });
          if (state.enemies.length < 2) {
            spawnEnemy({ kind: "borg", x: boss.x < LOGICAL_WIDTH / 2 ? 355 : 95, hoverY: 220, strafeAmp: 45 });
          }
          boss.attackTimer = 2.5;
        }
      }
    }

    if (
      state.ship.alive &&
      Math.abs(state.ship.x - boss.x) < 76 &&
      Math.abs(state.ship.y - boss.y) < 52
    ) {
      damagePlayer(28);
    }

    updateBossHUD();
  }

  function fireEnemyShot(x, y, vx, vy, style) {
    state.enemyBullets.push({
      x,
      y,
      vx,
      vy,
      style,
      radius: style === "shrike" || style === "borg" ? 6.0 : 5.2,
    });
  }

  // -------------------------------------------------------------------------
  // 15. CRYSTALS, POWER-UPS, RESCUE PODS, TORPEDOES & MEGA-PHASER
  // -------------------------------------------------------------------------
  function updateCrystals(simDt) {
    const magnet = getMagnetStats();

    for (let i = state.crystals.length - 1; i >= 0; i--) {
      const c = state.crystals[i];
      c.age += simDt;
      c.spin += c.spinSpeed * simDt;
      c.vx *= Math.exp(-3.2 * simDt);
      c.vy = lerp(c.vy, 95, 1 - Math.exp(-2.8 * simDt));

      if (state.ship.alive) {
        const dx = state.ship.x - c.x;
        const dy = state.ship.y - c.y;
        const d = Math.hypot(dx, dy);

        if (d < CONFIG.crystalPickupRadius) {
          state.crystalsEarnedThisRun += 1;
          saveData.dilithium += 1;
          persistSave();
          SFX.crystal();

          state.score += 50;
          spawnHitSparks(c.x, c.y, "#F9E2AE");
          spawnFloatingText(c.x, c.y - 8, "+1 ◆", "#F9E2AE");
          state.crystals.splice(i, 1);
          continue;
        }

        if (d < magnet.radius || c.magnetized) {
          c.magnetized = true;
          c.vx = (dx / Math.max(d, 1)) * magnet.pullSpeed;
          c.vy = (dy / Math.max(d, 1)) * magnet.pullSpeed;
        }
      }

      c.x += c.vx * simDt;
      c.y += c.vy * simDt;
      if (c.y > logicalHeight + 40) state.crystals.splice(i, 1);
    }
  }

  function updatePowerups(simDt) {
    const magnet = getMagnetStats();
    for (let i = state.powerups.length - 1; i >= 0; i--) {
      const p = state.powerups[i];
      p.age += simDt;
      let vx = Math.sin(p.age * 3.5) * 22;
      let vy = p.vy;

      if (state.ship.alive) {
        const dx = state.ship.x - p.x;
        const dy = state.ship.y - p.y;
        const d = Math.hypot(dx, dy);

        if (d < CONFIG.crystalPickupRadius + 10) {
          SFX.powerup();
          haptic(20);
          if (p.kind === "overcharge") {
            state.overchargeTimer = CONFIG.overchargeDuration;
            spawnFloatingText(p.x, p.y - 12, "PHASER OVERCHARGE!", "#F39C73");
            spawnHitSparks(p.x, p.y, "#F39C73");
          } else if (p.kind === "repair") {
            const heal = Math.round(state.ship.maxHp * 0.28);
            state.ship.hp = Math.min(state.ship.maxHp, state.ship.hp + heal);
            spawnFloatingText(p.x, p.y - 12, `+${heal} REPAIR NANITES!`, "#48ff8d");
            spawnHexRipple(state.ship.x, state.ship.y, "#48ff8d", 42);
          } else {
            // Refill lowest ability charge!
            const maxC = getTacticalStats().charges + 1;
            const arr = [
              { k: "shieldCharges", n: "SHIELD" },
              { k: "empCharges", n: "EMP" },
              { k: "megaCharges", n: "MEGA" },
            ].sort((a, b) => state.abilities[a.k] - state.abilities[b.k]);
            if (state.abilities[arr[0].k] < maxC) {
              state.abilities[arr[0].k] += 1;
              spawnFloatingText(p.x, p.y - 12, `+1 ${arr[0].n} CHARGE!`, "#7CE0F9");
              updateAbilityDockUI();
            } else {
              state.torpedoes = Math.min(getTorpedoStats().maxCount, state.torpedoes + 1);
              spawnFloatingText(p.x, p.y - 12, "+1 TORPEDO CELL!", "#7CE0F9");
              updateTorpedoUI();
            }
            spawnHitSparks(p.x, p.y, "#7CE0F9");
          }
          state.powerups.splice(i, 1);
          continue;
        }

        if (d < magnet.radius * 0.85 || p.magnetized) {
          p.magnetized = true;
          vx = (dx / Math.max(d, 1)) * 420;
          vy = (dy / Math.max(d, 1)) * 420;
        }
      }

      p.x += vx * simDt;
      p.y += vy * simDt;
      if (p.y > logicalHeight + 40) state.powerups.splice(i, 1);
    }
  }

  function updateRescuePods(simDt, rawDt) {
    for (let i = state.pods.length - 1; i >= 0; i--) {
      const pod = state.pods[i];
      pod.y += pod.vy * simDt;
      pod.driftPhase += simDt * 1.8;
      pod.x = clamp(pod.x + Math.sin(pod.driftPhase) * 14 * simDt, 46, LOGICAL_WIDTH - 46);

      const d = state.ship.alive ? dist(state.ship.x, state.ship.y, pod.x, pod.y) : Infinity;
      pod.beaming = d <= CONFIG.podRescueRadius;

      if (pod.beaming) {
        pod.progress = Math.min(1, pod.progress + rawDt / CONFIG.podRescueTime);
        if (pod.progress >= 1) {
          state.podsRescued += 1;
          state.score += 500 * state.comboMult;
          state.crystalsEarnedThisRun += 2;
          saveData.dilithium += 2;
          persistSave();
          SFX.transporter();
          haptic(25);

          state.ship.hp = Math.min(state.ship.maxHp, state.ship.hp + Math.round(state.ship.maxHp * 0.18));
          state.ship.transportGlow = 1.0;

          spawnTransporterShimmer(pod.x, pod.y);
          spawnFloatingText(pod.x, pod.y - 16, `BEAMED ABOARD! +${500 * state.comboMult}`, "#7CE0F9");
          state.pods.splice(i, 1);
          continue;
        }
      } else {
        pod.progress = Math.max(0, pod.progress - rawDt * 0.45);
      }

      if (pod.y > logicalHeight + 50) state.pods.splice(i, 1);
    }
  }

  function spawnTorpedoPickup(x, y) {
    state.torpedoPickups.push({
      x: clamp(x, 45, LOGICAL_WIDTH - 45),
      y,
      vy: 74,
      age: 0,
      magnetized: false,
    });
  }

  function detonateTorpedo(t) {
    const pal = t.isQuantum
      ? ["#7CE0F9", "#4DA6FF", "#F2EFE9", "#F9E2AE"]
      : ["#F39C73", "#E85545", "#F9E2AE", "#F2EFE9"];
    const splashR = t.splashRadius || 108;

    SFX.torpedoImpact();
    haptic([28, 18, 42]);
    spawnExplosion(t.x, t.y, pal, 38, splashR, 11, false);
    state.shockwaves.push({
      x: t.x,
      y: t.y,
      radius: 10,
      maxRadius: splashR * 1.25,
      life: 1.0,
      color: t.isQuantum ? "#F2EFE9" : "#F9E2AE",
    });

    for (let j = state.enemies.length - 1; j >= 0; j--) {
      const e = state.enemies[j];
      const d = dist(t.x, t.y, e.x, e.y);
      if (d < splashR + e.radius) {
        e.hp -= d < 42 ? t.damage : t.splashDamage;
        e.hitFlash = 1.0;
        if (e.hp <= 0) destroyEnemy(j, true);
      }
    }

    for (let k = state.asteroids.length - 1; k >= 0; k--) {
      const a = state.asteroids[k];
      if (dist(t.x, t.y, a.x, a.y) < splashR + a.radius) {
        a.hp -= t.damage;
        if (a.hp <= 0) destroyAsteroid(k, false);
      }
    }

    if (state.boss && state.phase === "boss" && state.boss.entered) {
      if (dist(t.x, t.y, state.boss.x, state.boss.y) < splashR + 78) {
        damageBossCoreOrGenerators(t.damage * 1.15, t.x, t.y, true);
      }
    }
  }

  function updateTorpedoes(simDt, rawDt) {
    if (state.torpedoCooldown > 0) {
      state.torpedoCooldown = Math.max(0, state.torpedoCooldown - rawDt);
      if (state.torpedoCooldown === 0) updateTorpedoUI();
    }

    for (let i = state.torpedoProjectiles.length - 1; i >= 0; i--) {
      const t = state.torpedoProjectiles[i];
      t.age += simDt;

      let target = null;
      let bestDist = 420;
      for (const e of state.enemies) {
        if (e.y < t.y + 40) {
          const d = dist(t.x, t.y, e.x, e.y);
          if (d < bestDist) { bestDist = d; target = e; }
        }
      }
      if (!target && state.boss && state.phase === "boss" && state.boss.entered) {
        target = state.boss;
      }

      if (target) {
        const desiredX = ((target.x - t.x) / Math.max(1, dist(t.x, t.y, target.x, target.y))) * CONFIG.torpedoSpeed;
        t.vx = lerp(t.vx, desiredX * 0.72, Math.min(1, simDt * 5.2));
      }

      t.x += t.vx * simDt;
      t.y += t.vy * simDt;

      if (Math.random() < simDt * 75) {
        addParticle({
          x: t.x + randomRange(-4, 4),
          y: t.y + 8,
          vx: randomRange(-18, 18),
          vy: randomRange(40, 110),
          radius: randomRange(2.2, 4.4),
          life: 0.85,
          decay: 3.4,
          drag: 1.5,
          color: t.isQuantum ? "#7CE0F9" : "#F39C73",
        });
      }

      let impacted = false;
      for (const e of state.enemies) {
        if (dist(t.x, t.y, e.x, e.y) < e.radius + 14) { impacted = true; break; }
      }
      if (!impacted) {
        for (const a of state.asteroids) {
          if (dist(t.x, t.y, a.x, a.y) < a.radius + 12) { impacted = true; break; }
        }
      }
      if (!impacted && state.boss && state.phase === "boss" && state.boss.entered) {
        if (Math.abs(t.x - state.boss.x) < 84 && Math.abs(t.y - state.boss.y) < 62) {
          impacted = true;
        }
      }

      if (impacted) {
        detonateTorpedo(t);
        state.torpedoProjectiles.splice(i, 1);
      } else if (t.y < -30) {
        state.torpedoProjectiles.splice(i, 1);
      }
    }

    const magnet = getMagnetStats();
    const maxTorps = getTorpedoStats().maxCount;
    for (let i = state.torpedoPickups.length - 1; i >= 0; i--) {
      const p = state.torpedoPickups[i];
      p.age += simDt;
      let vx = Math.sin(p.age * 3) * 18;
      let vy = p.vy;

      if (state.ship.alive) {
        const dx = state.ship.x - p.x;
        const dy = state.ship.y - p.y;
        const d = Math.hypot(dx, dy);

        if (d < CONFIG.crystalPickupRadius + 8) {
          if (state.torpedoes < maxTorps) {
            state.torpedoes += 1;
            spawnFloatingText(p.x, p.y - 12, "+1 TORPEDO!", "#7CE0F9");
          } else {
            state.score += 250;
            spawnFloatingText(p.x, p.y - 12, "MAX TORPS! +250", "#F9E2AE");
          }
          SFX.torpedoPickup();
          haptic(18);
          spawnHitSparks(p.x, p.y, "#7CE0F9");
          updateTorpedoUI();
          state.torpedoPickups.splice(i, 1);
          continue;
        }

        if (d < magnet.radius * 0.9 || p.magnetized) {
          p.magnetized = true;
          vx = (dx / Math.max(d, 1)) * 420;
          vy = (dy / Math.max(d, 1)) * 420;
        }
      }

      p.x += vx * simDt;
      p.y += vy * simDt;
      if (p.y > logicalHeight + 40) state.torpedoPickups.splice(i, 1);
    }
  }

  function updateMegaPhaserBeam(rawDt) {
    if (state.abilities.megaTimer <= 0 || !state.ship.alive) return;

    state.abilities.megaTimer = Math.max(0, state.abilities.megaTimer - rawDt);
    const beamHalfWidth = 28;
    const beamX = state.ship.x;
    const beamBottom = state.ship.y - 26;
    const dmgThisFrame = 46 * rawDt;

    for (let j = state.enemies.length - 1; j >= 0; j--) {
      const e = state.enemies[j];
      if (e.y < beamBottom && Math.abs(e.x - beamX) < e.radius + beamHalfWidth) {
        e.hp -= dmgThisFrame;
        e.hitFlash = 0.8;
        if (Math.random() < rawDt * 22) spawnHitSparks(e.x, e.y, "#F9E2AE");
        if (e.hp <= 0) destroyEnemy(j, true);
      }
    }

    for (let k = state.asteroids.length - 1; k >= 0; k--) {
      const a = state.asteroids[k];
      if (a.y < beamBottom && Math.abs(a.x - beamX) < a.radius + beamHalfWidth) {
        a.hp -= dmgThisFrame;
        if (a.hp <= 0) destroyAsteroid(k, false);
      }
    }

    if (state.boss && state.phase === "boss" && state.boss.entered) {
      const b = state.boss;
      if (b.y < beamBottom && Math.abs(b.x - beamX) < 88 + beamHalfWidth) {
        damageBossCoreOrGenerators(dmgThisFrame * 0.9, beamX, b.y + 30, false);
        if (Math.random() < rawDt * 24) spawnHitSparks(beamX, b.y + 28, "#F39C73");
      }
    }

    if (state.abilities.megaTimer === 0) updateAbilityDockUI();
  }

  // -------------------------------------------------------------------------
  // 16. MAIN SIMULATION UPDATE
  // -------------------------------------------------------------------------
  function update(rawDt) {
    if (state.paused) return;

    // State-driven end screen timer (no setTimeout race conditions!)
    if (state.endDelayTimer > 0) {
      state.endDelayTimer = Math.max(0, state.endDelayTimer - rawDt);
      if (state.endDelayTimer === 0 && state.pendingVictory !== null) {
        const win = state.pendingVictory;
        state.pendingVictory = null;
        if (state.phase !== "hangar" && state.phase !== "victory" && state.phase !== "gameover") {
          triggerEndScreen(win);
        }
      }
    }

    // Warp-jump transition timer
    if (state.warpTimer > 0) {
      state.warpTimer = Math.max(0, state.warpTimer - rawDt);
    }

    // Keyboard movement check
    const kbMoveX = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const kbMoveY = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    const kbActive = kbMoveX !== 0 || kbMoveY !== 0 || keys.fire;

    let targetTimeScale = 1.0;
    if (state.slowMoRemaining > 0 && !state.isTouching && !kbActive && isPlayablePhase()) {
      state.slowMoRemaining = Math.max(0, state.slowMoRemaining - rawDt);
      if (state.slowMoRemaining > CONFIG.slowMoRecoveryWindow) {
        targetTimeScale = CONFIG.slowMoScale;
      } else {
        const progress = 1 - state.slowMoRemaining / CONFIG.slowMoRecoveryWindow;
        targetTimeScale = lerp(CONFIG.slowMoScale, 1.0, easeOutCubic(progress));
      }
    } else if (kbActive) {
      state.slowMoRemaining = 0;
    }

    const timeBlendSpeed = state.isTouching || kbActive ? 14 : 11;
    state.timeScale += (targetTimeScale - state.timeScale) * (1 - Math.exp(-timeBlendSpeed * rawDt));

    const simDt = rawDt * state.timeScale;
    state.elapsed += simDt;

    // Combo & Overcharge timers
    if (state.comboTimer > 0 && isPlayablePhase()) {
      state.comboTimer = Math.max(0, state.comboTimer - simDt);
      if (state.comboTimer === 0) {
        state.comboKills = 0;
        state.comboMult = 1;
      }
    }
    if (state.overchargeTimer > 0 && isPlayablePhase()) {
      state.overchargeTimer = Math.max(0, state.overchargeTimer - rawDt);
    }

    // Enterprise-D passive shield auto-regeneration
    if (isPlayablePhase() && state.ship.alive) {
      state.sinceLastDamage += rawDt;
      if (
        getSelectedShip() === "enterprise_d" &&
        state.sinceLastDamage > 4.0 &&
        state.ship.hp < state.ship.maxHp
      ) {
        state.ship.hp = Math.min(state.ship.maxHp, state.ship.hp + 2.4 * rawDt);
      }
    }

    // Jupiter Storm periodic lightning flashes
    if (state.currentSector === 6 && isPlayablePhase()) {
      state.lightningFlash = Math.max(0, state.lightningFlash - rawDt * 3.8);
      state.lightningCooldown -= rawDt;
      if (state.lightningCooldown <= 0) {
        state.lightningFlash = 1.0;
        state.lightningCooldown = randomRange(5.5, 10.5);
        SFX.thunder();
      }
    } else {
      state.lightningFlash = 0;
    }

    state.shakeTimer = Math.max(0, state.shakeTimer - rawDt);
    if (state.shakeTimer === 0) state.shakePower = 0;
    state.damageFlash = Math.max(0, state.damageFlash - rawDt * 3.5);
    state.empFlash = Math.max(0, state.empFlash - rawDt * 2.8);

    if (state.abilities.shieldTimer > 0) {
      state.abilities.shieldTimer = Math.max(0, state.abilities.shieldTimer - rawDt);
      if (state.abilities.shieldTimer === 0) updateAbilityDockUI();
    }

    const warpMult = state.warpTimer > 0 ? 1 + state.warpTimer * 6.5 : 1;

    for (const neb of state.nebulae) {
      neb.y += neb.speed * simDt * (state.warpTimer > 0 ? 2.4 : 1);
      if (neb.y - neb.radius > logicalHeight + 40) {
        neb.y = -neb.radius - 40;
        neb.x = randomRange(30, LOGICAL_WIDTH - 30);
      }
    }

    for (const star of state.stars) {
      star.y += star.speed * simDt * warpMult;
      if (star.y > logicalHeight + 12) {
        star.y = -12;
        star.x = Math.random() * LOGICAL_WIDTH;
      }
    }

    const ship = state.ship;
    ship.invulnTimer = Math.max(0, ship.invulnTimer - rawDt);
    ship.muzzleFlash = Math.max(0, ship.muzzleFlash - rawDt * 14);
    ship.transportGlow = Math.max(0, ship.transportGlow - rawDt * 1.4);

    if (ship.alive) {
      if (state.phase === "hangar") {
        ship.x = LOGICAL_WIDTH / 2 + Math.sin(state.elapsed * 0.9) * 28;
        ship.y = logicalHeight * 0.78 + Math.cos(state.elapsed * 1.3) * 8;
        ship.bank = Math.cos(state.elapsed * 0.9) * 0.16;
      } else {
        const prevX = ship.x;
        const prevY = ship.y;

        if (kbMoveX !== 0 || kbMoveY !== 0) {
          const kbLen = Math.hypot(kbMoveX, kbMoveY) || 1;
          const kbSpeed = getSelectedShip() === "la_sirena" ? 500 : 440;
          ship.targetX = clamp(ship.x + (kbMoveX / kbLen) * kbSpeed * rawDt, CONFIG.shipMarginX, LOGICAL_WIDTH - CONFIG.shipMarginX);
          ship.targetY = clamp(ship.y + (kbMoveY / kbLen) * kbSpeed * rawDt, CONFIG.shipMarginTop, logicalHeight - CONFIG.shipMarginBottom);
        }

        const followSpeed = getSelectedShip() === "la_sirena" ? CONFIG.shipFollowSpeed * 1.15 : CONFIG.shipFollowSpeed;
        const moveDt = state.isTouching || kbActive ? rawDt : simDt;
        const moveFactor = 1 - Math.exp(-followSpeed * moveDt);
        ship.x += (ship.targetX - ship.x) * moveFactor;
        ship.y += (ship.targetY - ship.y) * moveFactor;

        const safeDt = Math.max(rawDt, 0.001);
        ship.vx = (ship.x - prevX) / safeDt;
        ship.vy = (ship.y - prevY) / safeDt;
        ship.bank += (clamp(ship.vx / 480, -1, 1) - ship.bank) * (1 - Math.exp(-12 * rawDt));

        ship.fireCooldown = Math.max(0, ship.fireCooldown - simDt);
        if ((state.isTouching || kbActive) && isPlayablePhase() && ship.fireCooldown <= 0) {
          firePhasers();
          ship.fireCooldown = getPhaserStats().cooldown;
        }
      }
    }

    if (isPlayablePhase()) {
      updateWaveDirector(simDt, rawDt);
      updateEnemies(simDt);
      updateAsteroids(simDt);
      updateBoss(simDt, rawDt);
      updateBossSpecials(simDt);
      updateCrystals(simDt);
      updatePowerups(simDt);
      updateTorpedoes(simDt, rawDt);
      updateRescuePods(simDt, rawDt);
      updateMegaPhaserBeam(rawDt);
    }

    // Player phasers
    for (let i = state.phasers.length - 1; i >= 0; i--) {
      const bolt = state.phasers[i];
      bolt.x += (bolt.vx || 0) * simDt;
      bolt.y += bolt.vy * simDt;

      if (bolt.y + bolt.length < -20 || bolt.x < -20 || bolt.x > LOGICAL_WIDTH + 20) {
        state.phasers.splice(i, 1);
        continue;
      }

      let hit = false;

      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        if (dist(bolt.x, bolt.y, e.x, e.y) < e.radius + 6) {
          e.hp -= bolt.damage;
          e.hitFlash = 1.0;
          spawnHitSparks(bolt.x, bolt.y);
          hit = true;
          if (e.hp <= 0) destroyEnemy(j, true);
          break;
        }
      }

      if (!hit) {
        for (let k = state.asteroids.length - 1; k >= 0; k--) {
          const a = state.asteroids[k];
          if (dist(bolt.x, bolt.y, a.x, a.y) < a.radius + 5) {
            a.hp -= bolt.damage;
            a.hitFlash = 1.0;
            spawnHitSparks(bolt.x, bolt.y, "#F39C73");
            hit = true;
            if (a.hp <= 0) destroyAsteroid(k, true);
            break;
          }
        }
      }

      if (!hit && state.boss && state.phase === "boss" && state.boss.entered) {
        hit = damageBossCoreOrGenerators(bolt.damage, bolt.x, bolt.y, false);
        if (hit && state.comboTimer > 0) {
          state.comboTimer = Math.min(CONFIG.comboDecayTime, state.comboTimer + 0.08);
        }
      }

      if (hit) state.phasers.splice(i, 1);
    }

    // Enemy bullets
    const hitR = getSelectedShip() === "la_sirena" ? 12.5 : CONFIG.shipHitRadius;
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const b = state.enemyBullets[i];
      b.x += b.vx * simDt;
      b.y += b.vy * simDt;

      const effectiveHitR = state.abilities.shieldTimer > 0 ? 38 : hitR;
      if (state.ship.alive && dist(b.x, b.y, state.ship.x, state.ship.y) < b.radius + effectiveHitR) {
        damagePlayer(b.style === "shrike" || b.style === "borg" ? 18 : 14);
        state.enemyBullets.splice(i, 1);
        continue;
      }

      if (b.y > logicalHeight + 30 || b.y < -40 || b.x < -40 || b.x > LOGICAL_WIDTH + 40) {
        state.enemyBullets.splice(i, 1);
      }
    }

    spawnThrusterParticles(simDt);

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      if (p.drag) {
        const d = Math.exp(-p.drag * simDt);
        p.vx *= d;
        p.vy *= d;
      }
      p.x += p.vx * simDt;
      p.y += p.vy * simDt;
      p.life -= p.decay * simDt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.life -= rawDt * 2.2;
      sw.radius = lerp(sw.maxRadius, 6, Math.max(0, sw.life));
      if (sw.life <= 0) state.shockwaves.splice(i, 1);
    }

    for (let i = state.hexRipples.length - 1; i >= 0; i--) {
      const hr = state.hexRipples[i];
      hr.life -= rawDt * 2.8;
      hr.radius = lerp(hr.maxRadius, 16, Math.max(0, hr.life));
      if (hr.life <= 0) state.hexRipples.splice(i, 1);
    }

    for (let i = state.transportBeams.length - 1; i >= 0; i--) {
      const beam = state.transportBeams[i];
      beam.life -= rawDt * 1.45;
      if (beam.life <= 0) state.transportBeams.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 34 * rawDt;
      ft.life -= rawDt * 1.05;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    if (isPlayablePhase()) updateHUD();
  }

  function updateHUD() {
    const hpPct = Math.round((state.ship.hp / state.ship.maxHp) * 100);
    healthText.textContent = `${hpPct}%`;
    healthFill.style.height = `${hpPct}%`;
    healthFill.classList.toggle("warn", hpPct <= 55 && hpPct > 25);
    healthFill.classList.toggle("danger", hpPct <= 25);
    healthText.classList.toggle("danger", hpPct <= 25);

    scoreText.textContent = String(state.score).padStart(5, "0");
    crystalCountEl.textContent = String(saveData.dilithium);
    podCountEl.textContent = String(state.podsRescued);

    // Combo badge
    if (state.comboMult > 1 && state.comboTimer > 0) {
      comboBadge.classList.remove("hidden");
      comboText.textContent = `x${state.comboMult} COMBO`;
      comboFill.style.width = `${clamp((state.comboTimer / CONFIG.comboDecayTime) * 100, 0, 100).toFixed(0)}%`;
    } else {
      comboBadge.classList.add("hidden");
    }

    // Overcharge badge
    if (state.overchargeTimer > 0) {
      overchargeBadge.classList.remove("hidden");
      overchargeTimerEl.textContent = `${state.overchargeTimer.toFixed(1)}s`;
    } else {
      overchargeBadge.classList.add("hidden");
    }

    const kbActive = keys.up || keys.down || keys.left || keys.right || keys.fire;
    const isSlowMo = state.slowMoRemaining > 0 && !state.isTouching && !kbActive && isPlayablePhase();
    if (isSlowMo) {
      modeBadge.classList.add("slow-mo");
      modeBadge.classList.remove("firing");
      modeText.textContent = "SLOW-MO";
      slowMoMeter.classList.add("active");
      const maxSM = getTacticalStats().slowMoDur;
      const pct = clamp((state.slowMoRemaining / maxSM) * 100, 0, 100);
      slowMoFill.style.width = `${pct.toFixed(1)}%`;
    } else if ((state.isTouching || kbActive) && isPlayablePhase()) {
      modeBadge.classList.remove("slow-mo");
      modeBadge.classList.add("firing");
      modeText.textContent = "PHASERS";
      slowMoMeter.classList.remove("active");
      slowMoFill.style.width = "0%";
    } else {
      modeBadge.classList.remove("slow-mo", "firing");
      modeText.textContent = "IMPULSE";
      slowMoMeter.classList.remove("active");
      slowMoFill.style.width = "0%";
    }
  }

  function updateBossHUD() {
    if (!state.boss) return;
    const pct = Math.max(0, Math.round((state.boss.hp / state.boss.maxHp) * 100));
    bossHpText.textContent = `${pct}%`;
    bossFill.style.width = `${pct}%`;

    if (state.boss.generators) {
      const alive = state.boss.generators.filter((g) => g.alive).length;
      const label = state.boss.type === "borg_supercube" ? "CONDUITS" : "GENERATORS";
      bossExtraEl.textContent = alive > 0 ? `${label}: ${alive}/4` : "CORE EXPOSED!";
    } else if (state.boss.phase2Triggered) {
      bossExtraEl.textContent = "PHASE 2";
    } else {
      bossExtraEl.textContent = "";
    }
  }

  // -------------------------------------------------------------------------
  // 17. RENDERING (Optimized 60 FPS, Angled Phasers, Warp Streaks, Storm FX)
  // -------------------------------------------------------------------------
  function drawSprite(sprite, x, y, scale = 1, rot = 0, bankX = 1, alpha = 1, withShadow = true) {
    const dw = sprite.width * scale;
    const dh = sprite.height * scale;

    if (withShadow && sprite.shadow) {
      ctx.save();
      ctx.globalAlpha = alpha * 0.36;
      ctx.translate(x + 9, y + 15);
      ctx.rotate(rot);
      ctx.scale(bankX * 0.94, 0.94);
      ctx.drawImage(sprite.shadow, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(bankX, 1);
    ctx.drawImage(sprite.canvas, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  function render() {
    const sec = getSectorTheme(state.currentSector);
    ctx.save();

    if (state.shakeTimer > 0 && state.shakePower > 0) {
      ctx.translate(
        randomRange(-state.shakePower, state.shakePower),
        randomRange(-state.shakePower, state.shakePower)
      );
    }

    // 1) Sector-themed deep-space gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, logicalHeight);
    bgGrad.addColorStop(0, sec.bgStops[0]);
    bgGrad.addColorStop(0.55, sec.bgStops[1]);
    bgGrad.addColorStop(1, sec.bgStops[2]);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-18, -18, LOGICAL_WIDTH + 36, logicalHeight + 36);

    // 2) Volumetric layered nebula / Jupiter storm clouds
    for (const neb of state.nebulae) {
      const grad = ctx.createRadialGradient(neb.x, neb.y, 10, neb.x, neb.y, neb.radius);
      grad.addColorStop(0, neb.color);
      grad.addColorStop(0.55, neb.color.replace(/[\d.]+\)$/, "0.08)"));
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(neb.x, neb.y, neb.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sector-specific atmospheric grids
    if (state.currentSector === 3 || state.currentSector === 6) {
      ctx.save();
      ctx.strokeStyle =
        state.currentSector === 6
          ? `rgba(243, 156, 115, ${(0.05 + 0.025 * Math.sin(state.elapsed * 2.5)).toFixed(3)})`
          : `rgba(42, 220, 110, ${(0.055 + 0.025 * Math.sin(state.elapsed * 2)).toFixed(3)})`;
      ctx.lineWidth = 1;
      const offset = (state.elapsed * 38) % 48;
      for (let y = offset; y < logicalHeight; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(LOGICAL_WIDTH, y);
        ctx.stroke();
      }
      ctx.restore();
    } else if (state.currentSector === 4 || state.currentSector === 5) {
      // Subtle Starfleet tactical cyan sensor grid
      ctx.save();
      ctx.strokeStyle = "rgba(77, 166, 255, 0.045)";
      ctx.lineWidth = 1;
      const offset = (state.elapsed * 30) % 64;
      for (let y = offset; y < logicalHeight; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(LOGICAL_WIDTH, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3) Parallax scrolling stars + Warp-Jump stretch!
    const warpStretch = state.warpTimer > 0 ? 1 + state.warpTimer * 26 : 1;
    for (const star of state.stars) {
      const twinkle = 0.72 + 0.28 * Math.sin(state.elapsed * star.twinkleSpeed + star.twinklePhase);
      ctx.globalAlpha = star.baseAlpha * twinkle;
      ctx.fillStyle = state.warpTimer > 0.2 ? "#b8ecff" : star.color;
      if (star.streak || state.warpTimer > 0.05) {
        const streakLen = star.size * (1.8 + 2.4 * state.timeScale) * warpStretch;
        ctx.fillRect(star.x - star.size * 0.5, star.y - streakLen * 0.5, star.size, streakLen);
        if (star.streak && state.warpTimer <= 0.05) {
          ctx.fillRect(star.x - star.size * 1.4, star.y - 0.5, star.size * 2.8, 1);
        }
      } else {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // 4) Rescue pods, Dilithium crystals, Power-ups, Torpedo pickups, Touch anchor
    drawRescuePods();
    drawCrystals();
    drawPowerups();
    drawTorpedoPickups();
    if (state.isTouching && isPlayablePhase()) drawTouchAnchor(state.pointerX, state.pointerY);

    // 5) Asteroids
    drawAsteroids();

    // 6) Shockwaves, Particles, Portal Rifts, Boss Beams & Mega-Phaser Beam
    drawShockwaves();
    drawParticles();
    drawPortalRifts();
    drawBossBeams();
    drawMegaPhaserBeam();

    // 7) Projectiles (Angled Phasers, Torpedoes, Enemy fire)
    drawPhasers();
    drawTorpedoes();
    drawEnemyBullets();

    // 8) Enemies & Boss
    drawEnemies();
    if (state.boss) drawBoss(state.boss);

    // 9) Player Ship, Shield Bubble & Hex Ripples
    if (state.ship.alive) {
      drawPlayerShip(state.ship);
      drawShieldBubble();
    }
    drawHexShieldRipples();

    // 10) Transporter beams, floating score callouts & screen overlays
    drawTransportBeams();
    drawFloatingTexts();
    drawScreenEffects();

    ctx.restore();
  }

  function drawPlayerShip(ship) {
    if (ship.invulnTimer > 0 && Math.floor(ship.invulnTimer * 18) % 2 === 0) return;

    const shipType = getSelectedShip();
    const scaleX = 1 - Math.abs(ship.bank) * 0.14;
    const rot = ship.bank * 0.075;

    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(rot);
    ctx.scale(scaleX, 1);
    ctx.globalCompositeOperation = "lighter";

    const flicker = 0.85 + 0.24 * Math.sin(state.elapsed * 48) + Math.random() * 0.12;
    const boost = ship.vy < -30 ? 1.28 : 1.0;
    const flameLen = (20 + (state.isTouching ? 8 : 0)) * flicker * boost;

    if (shipType === "enterprise_d") {
      [-28, 28].forEach((ex) => {
        const grad = ctx.createLinearGradient(ex, 56, ex, 56 + flameLen * 1.1);
        grad.addColorStop(0, "rgba(240, 252, 255, 0.98)");
        grad.addColorStop(0.4, "rgba(77, 166, 255, 0.88)");
        grad.addColorStop(1, "rgba(77, 166, 255, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ex - 4.5, 56);
        ctx.lineTo(ex + 4.5, 56);
        ctx.lineTo(ex, 56 + flameLen * 1.1);
        ctx.closePath();
        ctx.fill();
      });
    } else if (shipType === "titan_a") {
      [-28, 28].forEach((ex) => {
        const grad = ctx.createLinearGradient(ex, 52, ex, 52 + flameLen);
        grad.addColorStop(0, "rgba(240, 252, 255, 0.98)");
        grad.addColorStop(0.4, "rgba(77, 166, 255, 0.88)");
        grad.addColorStop(1, "rgba(77, 166, 255, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ex - 4.2, 52);
        ctx.lineTo(ex + 4.2, 52);
        ctx.lineTo(ex, 52 + flameLen);
        ctx.closePath();
        ctx.fill();
      });
    } else {
      const grad = ctx.createLinearGradient(0, 36, 0, 36 + flameLen * 1.2);
      grad.addColorStop(0, "rgba(242, 252, 255, 0.98)");
      grad.addColorStop(0.35, "rgba(124, 224, 249, 0.9)");
      grad.addColorStop(1, "rgba(77, 166, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-6, 36);
      ctx.lineTo(6, 36);
      ctx.lineTo(0, 36 + flameLen * 1.2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const sprite =
      shipType === "enterprise_d"
        ? SPRITES.enterpriseD
        : shipType === "titan_a"
        ? SPRITES.titanA
        : SPRITES.laSirena;
    drawSprite(sprite, ship.x, ship.y, 1.0, rot, scaleX, 1, true);

    if (ship.transportGlow > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(124, 224, 249, ${(ship.transportGlow * 0.85).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(ship.x, ship.y, 38 + (1 - ship.transportGlow) * 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (ship.muzzleFlash > 0.05) {
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(rot);
      ctx.scale(scaleX, 1);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = ship.muzzleFlash;
      ctx.fillStyle = state.overchargeTimer > 0 ? "#ffffff" : "#F9E2AE";
      const pts =
        shipType === "enterprise_d"
          ? [[-30, -24], [30, -24], [0, -38]]
          : shipType === "titan_a"
          ? [[-22, -24], [22, -24], [0, -34]]
          : [[-17, -37], [17, -37]];
      pts.forEach(([mx, my]) => {
        ctx.beginPath();
        ctx.arc(mx, my, 4.8 * ship.muzzleFlash, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }
  }

  function drawEnemies() {
    for (const e of state.enemies) {
      const sprite =
        e.kind === "borg"
          ? SPRITES.borgInterceptor
          : e.kind === "reliant"
          ? SPRITES.starfleetReliant
          : e.kind === "inquiry"
          ? SPRITES.starfleetInquiry
          : e.kind === "raider"
          ? SPRITES.raider
          : e.kind === "cloaker"
          ? SPRITES.cloaker
          : SPRITES.scout;

      drawSprite(sprite, e.x, e.y, 0.92, 0, 1, e.opacity, e.opacity > 0.4);

      if (e.kind === "cloaker" && e.opacity < 0.45) {
        ctx.save();
        ctx.strokeStyle = "rgba(124, 224, 249, 0.35)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (e.hitFlash > 0.2) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = e.hitFlash * 0.65;
        ctx.fillStyle = "#F2EFE9";
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if ((e.kind === "raider" || e.kind === "borg" || e.kind === "inquiry") && e.hp < e.maxHp) {
        const bw = 38;
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(e.x - bw / 2, e.y - 36, bw, 4);
        ctx.fillStyle = e.kind === "borg" ? "#48ff8d" : e.kind === "inquiry" ? "#7CE0F9" : "#F39C73";
        ctx.fillRect(e.x - bw / 2, e.y - 36, bw * Math.max(0, e.hp / e.maxHp), 4);
      }
    }
  }

  function drawAsteroids() {
    for (const a of state.asteroids) {
      const sprite = SPRITES.asteroids[a.variant % SPRITES.asteroids.length];
      drawSprite(sprite, a.x, a.y, a.scale, a.rot, 1, 1, true);
      if (a.hitFlash > 0.2) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = a.hitFlash * 0.45;
        ctx.fillStyle = "#F9E2AE";
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawPortalRifts() {
    if (state.portalRifts.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const r of state.portalRifts) {
      const open = clamp(r.life / 0.4, 0, 1);
      const rad = (24 + Math.sin(state.elapsed * 18) * 3) * open;
      const g = ctx.createRadialGradient(r.x, r.y, 2, r.x, r.y, rad * 1.4);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.35, "#E85545");
      g.addColorStop(0.7, "rgba(180, 60, 255, 0.7)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad * 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#F9E2AE";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBossBeams() {
    if (state.bossBeams.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (const bm of state.bossBeams) {
      const len = 900;
      const ex = bm.x + Math.cos(bm.angle) * len;
      const ey = bm.y + Math.sin(bm.angle) * len;

      if (bm.telegraph > 0) {
        // Crisp flashing telegraph aiming line
        const flash = 0.45 + 0.45 * Math.sin(state.elapsed * 32);
        ctx.strokeStyle = bm.color;
        ctx.globalAlpha = flash;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(bm.x, bm.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.setLineDash([]);

        // Charge glow at origin
        ctx.fillStyle = bm.color;
        ctx.beginPath();
        ctx.arc(bm.x, bm.y, 10 + (1 - bm.telegraph) * 10, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const fade = Math.min(1, bm.active / 0.25);
        const pulse = 1 + 0.14 * Math.sin(state.elapsed * 50);

        ctx.globalAlpha = 0.42 * fade;
        ctx.strokeStyle = bm.color;
        ctx.lineWidth = bm.width * 1.65 * pulse;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(bm.x, bm.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        ctx.globalAlpha = 0.95 * fade;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = bm.width * 0.45 * pulse;
        ctx.beginPath();
        ctx.moveTo(bm.x, bm.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawBoss(boss) {
    if (boss.type === "shrike") {
      drawSprite(SPRITES.shrike, boss.x, boss.y, 0.96, 0, 1, 1, true);
      const coreScale = 1 + boss.chargeGlow * 0.65 + 0.1 * Math.sin(state.elapsed * 9);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "rgba(232, 85, 69, 0.45)";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y + 8, 19 * coreScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E85545";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y + 8, 11 * coreScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F9E2AE";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y + 8, 5.5 * coreScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (boss.type === "borg_sphere") {
      drawSprite(SPRITES.borgSphere, boss.x, boss.y, 1.0, boss.turretAngle * 0.25, 1, 1, true);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let t = 0; t < 4; t++) {
        const ang = boss.turretAngle + (t * Math.PI) / 2;
        const tx = boss.x + Math.cos(ang) * 58;
        const ty = boss.y + Math.sin(ang) * 58;
        ctx.fillStyle = "#203329";
        ctx.beginPath();
        ctx.arc(tx, ty, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(72, 255, 141, 0.4)";
        ctx.beginPath();
        ctx.arc(tx, ty, 8 + boss.chargeGlow * 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#7affab";
        ctx.beginPath();
        ctx.arc(tx, ty, 4.5 + boss.chargeGlow * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (boss.type === "stargazer" || boss.type === "excelsior_ii") {
      const sp = boss.type === "stargazer" ? SPRITES.stargazer : SPRITES.excelsiorII;
      drawSprite(sp, boss.x, boss.y, 0.94, 0, 1, 1, true);

      // Subtle hijacked Borg-emerald pulse over the bridge
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const glowR = 14 + boss.chargeGlow * 8 + Math.sin(state.elapsed * 8) * 2;
      const g = ctx.createRadialGradient(boss.x, boss.y + 30, 2, boss.x, boss.y + 30, glowR);
      g.addColorStop(0, "rgba(122, 255, 171, 0.95)");
      g.addColorStop(0.5, "rgba(72, 255, 141, 0.45)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(boss.x, boss.y + 30, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (boss.type === "borg_cube" || boss.type === "borg_supercube") {
      const sp = boss.type === "borg_supercube" ? SPRITES.borgSupercube : SPRITES.borgCube;
      drawSprite(sp, boss.x, boss.y, 1.0, 0, 1, 1, true);

      const aliveGens = boss.generators.filter((g) => g.alive).length;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const corePulse = 1 + 0.14 * Math.sin(state.elapsed * 8) + boss.chargeGlow * 0.35;
      const coreR = (aliveGens > 0 ? 16 : 23) * corePulse;
      ctx.fillStyle = aliveGens > 0 ? "rgba(72, 255, 141, 0.4)" : "rgba(232, 85, 69, 0.5)";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, coreR * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = aliveGens > 0 ? "#48ff8d" : "#F39C73";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F2EFE9";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, 7 * corePulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      boss.generators.forEach((gen) => {
        const gx = boss.x + gen.ox;
        const gy = boss.y + gen.oy;
        if (gen.alive) {
          ctx.save();
          ctx.fillStyle = gen.hitFlash > 0.2 ? "#F2EFE9" : "#22382c";
          ctx.beginPath();
          ctx.arc(gx, gy, 14, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#5eff9b";
          ctx.beginPath();
          ctx.arc(gx, gy, 7.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#F9E2AE";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(gx, gy, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (gen.hp / gen.maxHp));
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.fillStyle = "#090c0b";
          ctx.beginPath();
          ctx.arc(gx, gy, 11, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      if (aliveGens > 0) {
        drawHexagon(
          boss.x,
          boss.y,
          boss.type === "borg_supercube" ? 42 : 36,
          `rgba(72, 255, 141, ${(0.35 + boss.shieldFlash * 0.55).toFixed(2)})`,
          2.2 + boss.shieldFlash * 1.8
        );
      }
    }

    if (boss.hitFlash > 0.2) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = boss.hitFlash * 0.35;
      ctx.fillStyle = "#F2EFE9";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, 64, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawHexagon(cx, cy, r, strokeStyle, lineWidth = 2) {
    ctx.save();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function drawHexShieldRipples() {
    if (state.hexRipples.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const hr of state.hexRipples) {
      ctx.globalAlpha = clamp(hr.life * 0.9, 0, 1);
      drawHexagon(hr.x, hr.y, hr.radius, hr.color, 2.8 * hr.life);
      drawHexagon(hr.x, hr.y, hr.radius * 0.72, "#F2EFE9", 1.3 * hr.life);
    }
    ctx.restore();
  }

  function drawMegaPhaserBeam() {
    if (state.abilities.megaTimer <= 0 || !state.ship.alive) return;
    const fade = Math.min(1, state.abilities.megaTimer / 0.35);
    const pulse = 1 + 0.14 * Math.sin(state.elapsed * 55);
    const x = state.ship.x;
    const bottomY = state.ship.y - 26;
    const outerW = 48 * pulse * fade;
    const coreW = 16 * pulse * fade;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const grad = ctx.createLinearGradient(x - outerW / 2, 0, x + outerW / 2, 0);
    grad.addColorStop(0, "rgba(232, 85, 69, 0)");
    grad.addColorStop(0.25, `rgba(243, 156, 115, ${(0.75 * fade).toFixed(2)})`);
    grad.addColorStop(0.5, `rgba(249, 226, 174, ${(0.95 * fade).toFixed(2)})`);
    grad.addColorStop(0.75, `rgba(243, 156, 115, ${(0.75 * fade).toFixed(2)})`);
    grad.addColorStop(1, "rgba(232, 85, 69, 0)");

    ctx.fillStyle = grad;
    ctx.fillRect(x - outerW / 2, 0, outerW, bottomY);

    ctx.fillStyle = `rgba(255, 252, 238, ${(0.95 * fade).toFixed(2)})`;
    ctx.fillRect(x - coreW / 2, 0, coreW, bottomY);
    ctx.beginPath();
    ctx.arc(x, bottomY, 22 * pulse * fade, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawShieldBubble() {
    if (state.abilities.shieldTimer <= 0) return;
    const t = state.abilities.shieldTimer;
    if (t < 1.2 && Math.floor(t * 14) % 2 === 0) return;

    const { x, y } = state.ship;
    const r = 42 + Math.sin(state.elapsed * 8) * 1.8;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const grad = ctx.createRadialGradient(x, y, r * 0.45, x, y, r);
    grad.addColorStop(0, "rgba(77, 166, 255, 0.04)");
    grad.addColorStop(0.75, "rgba(124, 224, 249, 0.22)");
    grad.addColorStop(1, "rgba(124, 224, 249, 0.65)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    drawHexagon(x, y, r * 0.88, "rgba(124, 224, 249, 0.45)", 1.3);

    ctx.strokeStyle = "rgba(124, 224, 249, 0.92)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawTouchAnchor(x, y) {
    ctx.save();
    ctx.strokeStyle = "rgba(124, 224, 249, 0.24)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(124, 224, 249, 0.28)";
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawParticles() {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const p of state.particles) {
      const r = Math.max(0.5, p.radius * p.life);
      ctx.globalAlpha = clamp(p.life * 0.85, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawShockwaves() {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const sw of state.shockwaves) {
      ctx.globalAlpha = clamp(sw.life * 0.78, 0, 1);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = Math.max(1.5, 4.5 * sw.life);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Fixed & Optimized: Angled Phaser Bolts tilt accurately along their velocity vector, zero shadowBlur overhead!
  function drawPhasers() {
    if (state.phasers.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";

    for (const bolt of state.phasers) {
      const mag = Math.hypot(bolt.vx || 0, bolt.vy) || 1;
      const tailX = bolt.x - ((bolt.vx || 0) / mag) * bolt.length;
      const tailY = bolt.y - (bolt.vy / mag) * bolt.length;

      // Soft outer glow stroke (fast replacement for shadowBlur)
      ctx.strokeStyle = bolt.oc ? "rgba(255, 195, 110, 0.36)" : "rgba(243, 156, 115, 0.32)";
      ctx.lineWidth = bolt.oc ? 11 : 9;
      ctx.beginPath();
      ctx.moveTo(bolt.x, bolt.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.strokeStyle = bolt.oc ? "rgba(255, 210, 130, 0.95)" : "rgba(243, 156, 115, 0.92)";
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(bolt.x, bolt.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.strokeStyle = bolt.oc ? "#ffffff" : "#F9E2AE";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(bolt.x, bolt.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTorpedoes() {
    if (state.torpedoProjectiles.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (const t of state.torpedoProjectiles) {
      const outer = t.isQuantum ? "#4DA6FF" : "#E85545";
      const mid = t.isQuantum ? "#7CE0F9" : "#F39C73";
      const flare = 16 + Math.sin(state.elapsed * 42 + t.age * 10) * 3;

      ctx.save();
      ctx.translate(t.x, t.y);

      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, flare * 1.45);
      glow.addColorStop(0, "#ffffff");
      glow.addColorStop(0.35, mid);
      glow.addColorStop(0.7, outer);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, flare * 1.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-flare * 1.25, 0);
      ctx.lineTo(flare * 1.25, 0);
      ctx.moveTo(0, -flare * 1.45);
      ctx.lineTo(0, flare * 1.45);
      ctx.stroke();

      ctx.restore();
    }
    ctx.restore();
  }

  function drawPowerups() {
    if (state.powerups.length === 0) return;
    for (const p of state.powerups) {
      const pulse = 1 + 0.14 * Math.sin(state.elapsed * 10 + p.age * 5);
      const col =
        p.kind === "overcharge" ? "#F39C73" : p.kind === "repair" ? "#48ff8d" : "#7CE0F9";
      const lbl =
        p.kind === "overcharge" ? "OVR" : p.kind === "repair" ? "REP" : "TAC";

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 16 * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 10px 'Antonio', 'Arial Narrow', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, 0, 0.5);
      ctx.restore();
    }
  }

  function drawTorpedoPickups() {
    if (state.torpedoPickups.length === 0) return;
    for (const p of state.torpedoPickups) {
      const pulse = 1 + 0.14 * Math.sin(state.elapsed * 9 + p.age * 5);
      ctx.save();
      ctx.translate(p.x, p.y);

      ctx.strokeStyle = "#E85545";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 17 * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 13);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.45, "#F39C73");
      g.addColorStop(1, "rgba(232, 85, 69, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.font = "700 10px 'Antonio', 'Arial Narrow', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#F9E2AE";
      ctx.fillText("TORP", p.x, p.y + 27);
      ctx.restore();
    }
  }

  // Optimized Enemy Bullets (fast layered glow without per-bullet shadowBlur)
  function drawEnemyBullets() {
    if (state.enemyBullets.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (const b of state.enemyBullets) {
      let outer = "#42ff7b";
      let core = "#e6ffef";
      if (b.style === "syndicate") { outer = "#ff4dc4"; core = "#ffe0f5"; }
      else if (b.style === "cloaker") { outer = "#7CE0F9"; core = "#F2EFE9"; }
      else if (b.style === "starfleet") { outer = "#F39C73"; core = "#fff5d6"; }
      else if (b.style === "shrike") { outer = "#E85545"; core = "#F9E2AE"; }
      else if (b.style === "borg") { outer = "#39ff85"; core = "#e8fff0"; }

      ctx.globalAlpha = 0.32;
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Optimized Crystals (no per-crystal shadowBlur)
  function drawCrystals() {
    if (state.crystals.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const c of state.crystals) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.spin);
      const pulse = 1 + 0.12 * Math.sin(state.elapsed * 9 + c.spin);
      ctx.scale(pulse, pulse);

      ctx.fillStyle = "rgba(243, 156, 115, 0.3)";
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#F39C73";
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(6.5, 0);
      ctx.lineTo(0, 10);
      ctx.lineTo(-6.5, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#F9E2AE";
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(3, 0);
      ctx.lineTo(0, 6);
      ctx.lineTo(-3, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawRescuePods() {
    for (const pod of state.pods) {
      ctx.save();
      const pulse = 0.22 + 0.12 * Math.sin(state.elapsed * 5);
      ctx.strokeStyle = pod.beaming ? "rgba(124, 224, 249, 0.65)" : `rgba(124, 224, 249, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(pod.x, pod.y, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (pod.beaming && state.ship.alive) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "rgba(77, 166, 255, 0.45)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(state.ship.x, state.ship.y);
        ctx.lineTo(pod.x, pod.y);
        ctx.stroke();
        ctx.strokeStyle = "rgba(124, 224, 249, 0.9)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(state.ship.x, state.ship.y);
        ctx.lineTo(pod.x, pod.y);
        ctx.stroke();
        ctx.restore();
      }

      if (pod.progress > 0) {
        ctx.save();
        ctx.strokeStyle = "#7CE0F9";
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(pod.x, pod.y, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pod.progress);
        ctx.stroke();
        ctx.restore();
      }

      drawSprite(SPRITES.escapePod, pod.x, pod.y, 1.0, Math.sin(pod.driftPhase) * 0.16, 1, 1, true);

      if (Math.sin(state.elapsed * 10) > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "#F39C73";
        ctx.beginPath();
        ctx.arc(pod.x, pod.y - 4, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      ctx.save();
      ctx.font = "700 11px 'Antonio', 'Arial Narrow', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = pod.beaming ? "#7CE0F9" : "#9FB4D6";
      ctx.fillText(pod.beaming ? "BEAMING..." : "POD", pod.x, pod.y + 46);
      ctx.restore();
    }
  }

  function drawTransportBeams() {
    if (state.transportBeams.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const beam of state.transportBeams) {
      const alpha = clamp(beam.life, 0, 1);
      const w = 32 * alpha + 6;
      const grad = ctx.createLinearGradient(beam.x - w / 2, beam.y, beam.x + w / 2, beam.y);
      grad.addColorStop(0, "rgba(77, 166, 255, 0)");
      grad.addColorStop(0.5, `rgba(124, 224, 249, ${(0.85 * alpha).toFixed(2)})`);
      grad.addColorStop(1, "rgba(77, 166, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(beam.x - w / 2, beam.y - 54, w, 108);

      ctx.fillStyle = `rgba(242, 239, 233, ${(0.72 * alpha).toFixed(2)})`;
      for (let k = -3; k <= 3; k++) {
        const yOff = k * 12 + Math.sin(state.elapsed * 30 + k) * 4;
        ctx.fillRect(beam.x - w * 0.35, beam.y + yOff, w * 0.7, 2);
      }
    }
    ctx.restore();
  }

  function drawFloatingTexts() {
    if (state.floatingTexts.length === 0) return;
    ctx.save();
    ctx.font = "700 14px 'Antonio', 'Arial Narrow', sans-serif";
    ctx.textAlign = "center";
    for (const ft of state.floatingTexts) {
      ctx.globalAlpha = clamp(ft.life, 0, 1);
      ctx.fillStyle = "#000000";
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  function drawScreenEffects() {
    const cx = LOGICAL_WIDTH / 2;
    const cy = logicalHeight / 2;
    const outerRadius = Math.hypot(cx, cy);

    const slowIntensity = clamp((1 - state.timeScale) / (1 - CONFIG.slowMoScale), 0, 1);
    if (slowIntensity > 0.02) {
      const vignette = ctx.createRadialGradient(cx, cy, outerRadius * 0.42, cx, cy, outerRadius);
      vignette.addColorStop(0, "rgba(77, 166, 255, 0)");
      vignette.addColorStop(1, `rgba(77, 166, 255, ${(0.24 * slowIntensity).toFixed(3)})`);
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, logicalHeight);
    }

    if (state.warpTimer > 0.05) {
      ctx.fillStyle = `rgba(124, 224, 249, ${(0.22 * clamp(state.warpTimer, 0, 1)).toFixed(3)})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, logicalHeight);
    }

    if (state.lightningFlash > 0.02) {
      ctx.fillStyle = `rgba(255, 228, 195, ${(0.24 * state.lightningFlash).toFixed(3)})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, logicalHeight);
    }

    if (state.phase === "red_alert") {
      const pulse = 0.14 + 0.14 * Math.sin(state.redAlertPulse);
      const alertGrad = ctx.createRadialGradient(cx, cy, outerRadius * 0.35, cx, cy, outerRadius);
      alertGrad.addColorStop(0, "rgba(232, 85, 69, 0)");
      alertGrad.addColorStop(1, `rgba(232, 85, 69, ${pulse.toFixed(3)})`);
      ctx.fillStyle = alertGrad;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, logicalHeight);
    }

    if (state.damageFlash > 0.02) {
      ctx.fillStyle = `rgba(232, 85, 69, ${(0.26 * state.damageFlash).toFixed(3)})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, logicalHeight);
    }

    if (state.empFlash > 0.02) {
      ctx.fillStyle = `rgba(124, 224, 249, ${(0.28 * state.empFlash).toFixed(3)})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, logicalHeight);
    }
  }

  // -------------------------------------------------------------------------
  // 18. HELPERS & MAIN LOOP
  // -------------------------------------------------------------------------
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function dist(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  let lastTimestamp = 0;
  function gameLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const rawDt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
    lastTimestamp = timestamp;

    update(rawDt);
    render();
    requestAnimationFrame(gameLoop);
  }

  resizeCanvas();
  initSpaceBackground(saveData.selectedSector);
  openHangar();

  window.addEventListener("resize", resizeCanvas);
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(resizeCanvas).observe(canvas);
  }

  requestAnimationFrame(gameLoop);
})();
