/* =========================================================================
   LA SIRENA — Star Trek: Picard Vertical Space Shooter
   Major Upgrade:
     - USS Titan-A LCARS Interface + Sector Select (Sectors 1, 2, 3)
     - Screen-Accurate Pre-Rendered La Sirena & Unlockable USS Titan-A
     - Sector 2 (Ryton Nebula: Asteroids, Cloaking Romulans, Borg Sphere)
     - Sector 3 (Borg Cube Approach: Interceptors, Tactical Cube + 4 Generators)
     - Built-In Web Audio Sci-Fi Sound Effects + Mute Toggle
     - Hexagonal Shield Ripples, Drop Shadows & Layered Nebulae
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

  // Pre-render all high-detail ship, asteroid & boss textures once at startup
  const SPRITES = window.SpriteBank.init();
  const SFX = window.SoundFX;

  // -------------------------------------------------------------------------
  // 1. CANVAS & DOM REFERENCES
  // -------------------------------------------------------------------------
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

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

  const hangarScreen = document.getElementById("hangarScreen");
  const hangarDilithium = document.getElementById("hangarDilithium");
  const hangarBestScore = document.getElementById("hangarBestScore");
  const hangarWins = document.getElementById("hangarWins");
  const sectorDescLine = document.getElementById("sectorDescLine");
  const shipPerkLine = document.getElementById("shipPerkLine");
  const launchBtn = document.getElementById("launchBtn");
  const launchBtnText = document.getElementById("launchBtnText");

  const sectorBtns = {
    1: { btn: document.getElementById("sectorBtn1"), status: document.getElementById("sectorStatus1") },
    2: { btn: document.getElementById("sectorBtn2"), status: document.getElementById("sectorStatus2") },
    3: { btn: document.getElementById("sectorBtn3"), status: document.getElementById("sectorStatus3") },
  };

  const selectSirenaBtn = document.getElementById("selectSirenaBtn");
  const selectTitanBtn = document.getElementById("selectTitanBtn");
  const sirenaState = document.getElementById("sirenaState");
  const titanState = document.getElementById("titanState");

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
  };

  const endScreen = document.getElementById("endScreen");
  const endKicker = document.getElementById("endKicker");
  const endTitle = document.getElementById("endTitle");
  const endSubtitle = document.getElementById("endSubtitle");
  const finalScore = document.getElementById("finalScore");
  const finalKills = document.getElementById("finalKills");
  const finalCrystals = document.getElementById("finalCrystals");
  const finalPods = document.getElementById("finalPods");
  const endBankedDilithium = document.getElementById("endBankedDilithium");
  const hangarBtn = document.getElementById("hangarBtn");
  const retryBtn = document.getElementById("retryBtn");

  const LOGICAL_WIDTH = 450;
  let logicalHeight = 800;

  // -------------------------------------------------------------------------
  // 2. PERMANENT SAVE DATA (Fully Compatible with Earlier Saves!)
  // -------------------------------------------------------------------------
  const SAVE_KEY = "la_sirena_save_v1";
  const TITAN_UNLOCK_COST = 45;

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
      cooldown: [0.095, 0.082, 0.086, 0.076, 0.074],
      damage: [1.0, 1.2, 1.25, 1.45, 1.55],
    },
    shields: {
      maxLevel: 5,
      costs: [10, 22, 36, 55],
      descriptions: [
        "100 base shield integrity",
        "125 base shield integrity",
        "150 base shield integrity",
        "180 base shield integrity",
        "220 base shields + extended deflectors",
      ],
      maxHp: [100, 125, 150, 180, 220],
      invuln: [0.9, 0.98, 1.06, 1.15, 1.25],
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
  };

  function defaultSave() {
    return {
      dilithium: 0,
      bestScore: 0,
      missionsWon: 0,
      unlockedSector: 1,
      selectedSector: 1,
      titanUnlocked: false,
      selectedShip: "la_sirena",
      muted: false,
      upgrades: { phasers: 1, shields: 1, magnet: 1 },
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      const wins = Math.max(0, Number(parsed.missionsWon) || 0);
      const unlocked = clamp(
        Number(parsed.unlockedSector) || (wins >= 1 ? 2 : 1),
        1,
        3
      );
      const titanUnlocked = Boolean(parsed.titanUnlocked);
      return {
        dilithium: Math.max(0, Number(parsed.dilithium) || 0),
        bestScore: Math.max(0, Number(parsed.bestScore) || 0),
        missionsWon: wins,
        unlockedSector: unlocked,
        selectedSector: clamp(Number(parsed.selectedSector) || 1, 1, unlocked),
        titanUnlocked,
        selectedShip: titanUnlocked && parsed.selectedShip === "titan_a" ? "titan_a" : "la_sirena",
        muted: Boolean(parsed.muted),
        upgrades: {
          phasers: clamp(Number(parsed.upgrades?.phasers) || 1, 1, 5),
          shields: clamp(Number(parsed.upgrades?.shields) || 1, 1, 5),
          magnet: clamp(Number(parsed.upgrades?.magnet) || 1, 1, 5),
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

  // Initialize mute state
  SFX.setMuted(saveData.muted);
  function syncMuteUI() {
    muteLabel.textContent = saveData.muted ? "MUTED" : "SFX ON";
    muteBtn.classList.toggle("muted", saveData.muted);
  }
  syncMuteUI();

  muteBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
  muteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    saveData.muted = !saveData.muted;
    SFX.setMuted(saveData.muted);
    persistSave();
    syncMuteUI();
    if (!saveData.muted) SFX.lcarsBeep(880);
  });

  // -------------------------------------------------------------------------
  // 3. SECTOR DEFINITIONS (3 Distinct Levels + Bosses)
  // -------------------------------------------------------------------------
  const SECTORS = {
    1: {
      id: 1,
      shortName: "DEEP SPACE",
      summary: "DEEP SPACE • BOSS: THE SHRIKE",
      bossName: "THE SHRIKE // HOSTILE WARSHIP",
      alertText: "MASSIVE WARSHIP APPROACHING — THE SHRIKE",
      bossType: "shrike",
      victoryBonus: 12,
      bgStops: ["#02040a", "#050a16", "#02040c"],
      nebulaPalette: [
        "rgba(32, 54, 128, 0.24)",
        "rgba(16, 86, 112, 0.18)",
        "rgba(128, 28, 52, 0.17)",
        "rgba(42, 34, 110, 0.20)",
      ],
      waves: [
        {
          kicker: "SECTOR 01 // WAVE 1 OF 3",
          title: "ROMULAN SCOUT PATROL",
          events: [
            { time: 0.6, kind: "scout", x: 110, pattern: "sine", amp: 65, freq: 2.0 },
            { time: 1.2, kind: "scout", x: 225, pattern: "sine", amp: -65, freq: 2.0 },
            { time: 1.8, kind: "scout", x: 340, pattern: "sine", amp: 65, freq: 2.0 },
            { time: 3.1, kind: "pod", x: 225 },
            { time: 4.0, kind: "scout", x: 95, pattern: "v_swoop", targetX: 165 },
            { time: 4.5, kind: "scout", x: 355, pattern: "v_swoop", targetX: 285 },
            { time: 5.0, kind: "scout", x: 225, pattern: "sine", amp: 85, freq: 2.3 },
          ],
        },
        {
          kicker: "SECTOR 01 // WAVE 2 OF 3",
          title: "SYNDICATE RAIDER AMBUSH",
          events: [
            { time: 0.7, kind: "raider", x: 120, hoverY: 175, strafeAmp: 55 },
            { time: 1.1, kind: "raider", x: 330, hoverY: 175, strafeAmp: -55 },
            { time: 2.5, kind: "scout", x: 75, pattern: "cross", vx: 72 },
            { time: 3.0, kind: "scout", x: 375, pattern: "cross", vx: -72 },
            { time: 4.2, kind: "pod", x: 150 },
            { time: 5.0, kind: "raider", x: 225, hoverY: 165, strafeAmp: 80 },
          ],
        },
        {
          kicker: "SECTOR 01 // FINAL WAVE",
          title: "OUTER PERIMETER BREACH",
          events: [
            { time: 0.6, kind: "raider", x: 115, hoverY: 165, strafeAmp: 50 },
            { time: 0.6, kind: "raider", x: 335, hoverY: 165, strafeAmp: -50 },
            { time: 2.0, kind: "scout", x: 90, pattern: "sine", amp: 65, freq: 2.4 },
            { time: 2.5, kind: "scout", x: 225, pattern: "sine", amp: -85, freq: 2.2 },
            { time: 3.0, kind: "scout", x: 360, pattern: "sine", amp: 65, freq: 2.4 },
            { time: 4.2, kind: "pod", x: 300 },
            { time: 5.0, kind: "raider", x: 225, hoverY: 185, strafeAmp: 90 },
          ],
        },
      ],
    },

    2: {
      id: 2,
      shortName: "RYTON NEBULA",
      summary: "RYTON NEBULA • ASTEROIDS • BOSS: BORG SPHERE",
      bossName: "BORG SPHERE // ROTATING TURRETS",
      alertText: "BORG SIGNATURE DETECTED — BORG SPHERE",
      bossType: "borg_sphere",
      victoryBonus: 18,
      bgStops: ["#070516", "#160d24", "#0c0714"],
      nebulaPalette: [
        "rgba(66, 48, 168, 0.30)",
        "rgba(218, 118, 38, 0.25)",
        "rgba(42, 32, 128, 0.28)",
        "rgba(243, 156, 115, 0.20)",
      ],
      waves: [
        {
          kicker: "SECTOR 02 // WAVE 1 OF 3",
          title: "RYTON ASTEROID DRIFT",
          events: [
            { time: 0.5, kind: "asteroid", x: 115, vx: 12, vy: 82 },
            { time: 1.0, kind: "cloaker", x: 225, pattern: "sine", amp: 85, freq: 1.9 },
            { time: 1.6, kind: "asteroid", x: 345, vx: -14, vy: 86 },
            { time: 2.2, kind: "cloaker", x: 120, pattern: "v_swoop", targetX: 165 },
            { time: 2.8, kind: "cloaker", x: 330, pattern: "v_swoop", targetX: 285 },
            { time: 3.5, kind: "pod", x: 225 },
            { time: 4.4, kind: "asteroid", x: 200, vx: 16, vy: 90 },
            { time: 5.0, kind: "asteroid", x: 315, vx: -12, vy: 78 },
          ],
        },
        {
          kicker: "SECTOR 02 // WAVE 2 OF 3",
          title: "CLOAKED WARBIRD AMBUSH",
          events: [
            { time: 0.6, kind: "cloaker", x: 100, pattern: "sine", amp: 70, freq: 2.2 },
            { time: 1.0, kind: "cloaker", x: 350, pattern: "sine", amp: -70, freq: 2.2 },
            { time: 1.7, kind: "asteroid", x: 225, vx: -8, vy: 84 },
            { time: 2.3, kind: "raider", x: 130, hoverY: 175, strafeAmp: 55 },
            { time: 2.8, kind: "raider", x: 320, hoverY: 175, strafeAmp: -55 },
            { time: 3.9, kind: "asteroid", x: 95, vx: 18, vy: 88 },
            { time: 4.5, kind: "cloaker", x: 225, pattern: "sine", amp: 95, freq: 2.4 },
            { time: 5.1, kind: "asteroid", x: 360, vx: -18, vy: 92 },
          ],
        },
        {
          kicker: "SECTOR 02 // FINAL WAVE",
          title: "NEBULA GAUNTLET",
          events: [
            { time: 0.5, kind: "asteroid", x: 130, vx: 10, vy: 86 },
            { time: 0.9, kind: "asteroid", x: 320, vx: -10, vy: 86 },
            { time: 1.5, kind: "cloaker", x: 140, pattern: "cross", vx: 65 },
            { time: 1.9, kind: "cloaker", x: 310, pattern: "cross", vx: -65 },
            { time: 2.8, kind: "pod", x: 165 },
            { time: 3.3, kind: "raider", x: 225, hoverY: 165, strafeAmp: 90 },
            { time: 4.2, kind: "cloaker", x: 105, pattern: "sine", amp: 65, freq: 2.4 },
            { time: 4.6, kind: "cloaker", x: 345, pattern: "sine", amp: -65, freq: 2.4 },
            { time: 5.4, kind: "asteroid", x: 225, vx: 0, vy: 95 },
          ],
        },
      ],
    },

    3: {
      id: 3,
      shortName: "BORG CUBE",
      summary: "BORG CUBE APPROACH • BOSS: TACTICAL CUBE",
      bossName: "BORG TACTICAL CUBE",
      alertText: "RESISTANCE IS FUTILE — BORG TACTICAL CUBE",
      bossType: "borg_cube",
      victoryBonus: 30,
      bgStops: ["#010804", "#04160b", "#010603"],
      nebulaPalette: [
        "rgba(24, 152, 74, 0.25)",
        "rgba(12, 108, 62, 0.22)",
        "rgba(42, 198, 105, 0.16)",
        "rgba(18, 92, 58, 0.24)",
      ],
      waves: [
        {
          kicker: "SECTOR 03 // WAVE 1 OF 3",
          title: "BORG INTERCEPTOR VANGUARD",
          events: [
            { time: 0.6, kind: "borg", x: 120, hoverY: 170, strafeAmp: 50 },
            { time: 1.1, kind: "borg", x: 330, hoverY: 170, strafeAmp: -50 },
            { time: 2.4, kind: "cloaker", x: 225, pattern: "sine", amp: 90, freq: 2.3 },
            { time: 3.3, kind: "pod", x: 225 },
            { time: 4.1, kind: "borg", x: 225, hoverY: 155, strafeAmp: 85 },
            { time: 5.0, kind: "scout", x: 95, pattern: "cross", vx: 78 },
            { time: 5.4, kind: "scout", x: 355, pattern: "cross", vx: -78 },
          ],
        },
        {
          kicker: "SECTOR 03 // WAVE 2 OF 3",
          title: "ASSIMILATION SWARM",
          events: [
            { time: 0.6, kind: "borg", x: 110, hoverY: 185, strafeAmp: 45 },
            { time: 0.9, kind: "borg", x: 225, hoverY: 155, strafeAmp: 70 },
            { time: 1.2, kind: "borg", x: 340, hoverY: 185, strafeAmp: -45 },
            { time: 3.0, kind: "cloaker", x: 100, pattern: "sine", amp: 70, freq: 2.4 },
            { time: 3.4, kind: "cloaker", x: 350, pattern: "sine", amp: -70, freq: 2.4 },
            { time: 4.5, kind: "raider", x: 225, hoverY: 175, strafeAmp: 95 },
          ],
        },
        {
          kicker: "SECTOR 03 // FINAL WAVE",
          title: "CUBE DEFENSIVE PERIMETER",
          events: [
            { time: 0.6, kind: "borg", x: 125, hoverY: 165, strafeAmp: 55 },
            { time: 0.6, kind: "borg", x: 325, hoverY: 165, strafeAmp: -55 },
            { time: 2.0, kind: "cloaker", x: 145, pattern: "v_swoop", targetX: 110 },
            { time: 2.0, kind: "cloaker", x: 305, pattern: "v_swoop", targetX: 340 },
            { time: 3.1, kind: "pod", x: 285 },
            { time: 4.0, kind: "borg", x: 115, hoverY: 195, strafeAmp: 60 },
            { time: 4.4, kind: "borg", x: 335, hoverY: 195, strafeAmp: -60 },
            { time: 5.2, kind: "raider", x: 225, hoverY: 160, strafeAmp: 85 },
          ],
        },
      ],
    },
  };

  // -------------------------------------------------------------------------
  // 4. TUNABLE GAMEPLAY SETTINGS & STATE
  // -------------------------------------------------------------------------
  const CONFIG = {
    thumbOffsetY: 78,
    shipFollowSpeed: 18,
    shipMarginX: 34,
    shipMarginTop: 76,
    shipMarginBottom: 46,
    shipHitRadius: 14,
    phaserSpeed: 1000,
    slowMoDuration: 2.5,
    slowMoScale: 0.22,
    slowMoRecoveryWindow: 0.65,
    crystalPickupRadius: 28,
    podRescueRadius: 94,
    podRescueTime: 2.0,
    redAlertDuration: 2.7,
    shieldBubbleDuration: 6.0,
    megaBeamDuration: 2.6,
    startingCharges: 2,
    startingTorpedoes: 3,
    maxTorpedoes: 8,
    torpedoSpeed: 640,
    torpedoSplashRadius: 108,
    maxParticles: 280,
  };

  const state = {
    phase: "hangar", // "hangar" | "waves" | "red_alert" | "boss" | "boss_dying" | "victory" | "gameover"
    currentSector: saveData.selectedSector,
    isTouching: false,
    activePointerId: null,
    hasFlownThisMission: false,
    pointerX: LOGICAL_WIDTH / 2,
    pointerY: logicalHeight * 0.78,

    timeScale: 1.0,
    slowMoRemaining: 0,
    elapsed: 0,

    score: 0,
    kills: 0,
    crystalsEarnedThisRun: 0,
    podsRescued: 0,

    waveIndex: 0,
    waveTime: 0,
    waveEventCursor: 0,
    waveClearDelay: 0,
    waveBannerTimer: 0,
    redAlertTimer: 0,
    redAlertAlarmCooldown: 0,

    shakeTimer: 0,
    shakePower: 0,
    damageFlash: 0,
    redAlertPulse: 0,
    empFlash: 0,

    abilities: {
      shieldCharges: CONFIG.startingCharges,
      empCharges: CONFIG.startingCharges,
      megaCharges: CONFIG.startingCharges,
      shieldTimer: 0,
      megaTimer: 0,
    },

    torpedoes: CONFIG.startingTorpedoes,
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
    enemyBullets: [],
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

  function isTitanSelected() {
    return saveData.titanUnlocked && saveData.selectedShip === "titan_a";
  }

  function getPhaserStats() {
    const idx = saveData.upgrades.phasers - 1;
    return {
      level: saveData.upgrades.phasers,
      cooldown: UPGRADE_TIERS.phasers.cooldown[idx],
      damage: UPGRADE_TIERS.phasers.damage[idx] * (isTitanSelected() ? 1.12 : 1.0),
    };
  }

  function getShieldStats() {
    const idx = saveData.upgrades.shields - 1;
    const titanBonus = isTitanSelected() ? 1.4 : 1.0;
    return {
      maxHp: Math.round(UPGRADE_TIERS.shields.maxHp[idx] * titanBonus),
      invuln: UPGRADE_TIERS.shields.invuln[idx] + (isTitanSelected() ? 0.12 : 0),
    };
  }

  function getMagnetStats() {
    const idx = saveData.upgrades.magnet - 1;
    return {
      radius: UPGRADE_TIERS.magnet.radius[idx],
      pullSpeed: UPGRADE_TIERS.magnet.pullSpeed[idx],
    };
  }

  // -------------------------------------------------------------------------
  // 5. HANGAR UI (Sector Select, Ship Bay, Upgrades)
  // -------------------------------------------------------------------------
  function renderHangarUI() {
    hangarDilithium.textContent = saveData.dilithium.toLocaleString();
    hangarBestScore.textContent = saveData.bestScore.toLocaleString();
    hangarWins.textContent = String(saveData.missionsWon);

    // 1) Sector Select Tabs
    [1, 2, 3].forEach((secId) => {
      const { btn, status } = sectorBtns[secId];
      const unlocked = secId <= saveData.unlockedSector;
      const selected = secId === saveData.selectedSector;

      btn.classList.toggle("locked", !unlocked);
      btn.classList.toggle("unlocked", unlocked && !selected);
      btn.classList.toggle("selected", selected);
      btn.disabled = !unlocked;

      if (!unlocked) {
        status.textContent = "LOCKED";
      } else if (selected) {
        status.textContent = "SELECTED";
      } else {
        status.textContent = "READY";
      }
    });

    const activeSec = SECTORS[saveData.selectedSector];
    sectorDescLine.textContent = activeSec.summary;
    launchBtnText.textContent = `ENGAGE // SECTOR 0${activeSec.id}`;

    // 2) Starship Bay (La Sirena vs Unlockable USS Titan-A)
    const titanOn = isTitanSelected();
    selectSirenaBtn.classList.toggle("selected", !titanOn);
    selectSirenaBtn.classList.toggle("available", titanOn);
    sirenaState.textContent = titanOn ? "SELECT" : "ACTIVE";

    if (saveData.titanUnlocked) {
      selectTitanBtn.disabled = false;
      selectTitanBtn.classList.toggle("selected", titanOn);
      selectTitanBtn.classList.toggle("available", !titanOn);
      selectTitanBtn.classList.remove("can-buy");
      titanState.textContent = titanOn ? "ACTIVE" : "SELECT";
    } else {
      const canBuy = saveData.dilithium >= TITAN_UNLOCK_COST;
      selectTitanBtn.disabled = !canBuy;
      selectTitanBtn.classList.remove("selected", "available");
      selectTitanBtn.classList.toggle("can-buy", canBuy);
      titanState.textContent = `UNLOCK ◆ ${TITAN_UNLOCK_COST}`;
    }

    shipPerkLine.textContent = titanOn
      ? "USS TITAN-A • +40% SHIELDS & WIDE PHASERS"
      : "LA SIRENA • AGILE CRIMSON FREIGHTER";

    // 3) 3 Permanent Upgrade Tracks
    ["phasers", "shields", "magnet"].forEach((key) => {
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

  // Sector selection click handlers
  [1, 2, 3].forEach((secId) => {
    sectorBtns[secId].btn.addEventListener("click", () => {
      if (secId > saveData.unlockedSector) return;
      saveData.selectedSector = secId;
      state.currentSector = secId;
      persistSave();
      SFX.lcarsBeep(760 + secId * 70);
      initSpaceBackground(secId);
      renderHangarUI();
    });
  });

  // Ship selection & USS Titan-A unlock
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
    SFX.lcarsBeep(920);
    renderHangarUI();
  });

  // Upgrade purchase buttons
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
      renderHangarUI();
    });
  });

  function openHangar() {
    state.phase = "hangar";
    state.currentSector = saveData.selectedSector;
    state.isTouching = false;
    state.activePointerId = null;
    state.slowMoRemaining = 0;
    state.timeScale = 1.0;

    state.phasers = [];
    state.torpedoProjectiles = [];
    state.torpedoPickups = [];
    state.enemyBullets = [];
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

    hudTop.classList.add("hidden");
    verticalGauge.classList.add("hidden");
    torpedoBtn.classList.add("hidden");
    startHint.classList.add("hidden");
    waveBanner.classList.remove("visible");
    redAlertBanner.classList.remove("visible");
    bossBarWrap.classList.remove("visible");
    abilityDock.classList.remove("visible");
    endScreen.classList.remove("visible", "gameover");

    initSpaceBackground(saveData.selectedSector);
    renderHangarUI();
    hangarScreen.classList.add("visible");
  }

  launchBtn.addEventListener("click", () => {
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

  // -------------------------------------------------------------------------
  // 6. SPECIAL ABILITIES (Pop-Up Buttons on Finger Lift)
  // -------------------------------------------------------------------------
  function activateAbility(kind) {
    if (!isPlayablePhase() || !state.ship.alive) return;

    if (kind === "shield") {
      if (state.abilities.shieldCharges <= 0 || state.abilities.shieldTimer > 0.2) return;
      state.abilities.shieldCharges -= 1;
      state.abilities.shieldTimer = CONFIG.shieldBubbleDuration;
      SFX.lcarsBeep(980, 0.11);
      spawnHexRipple(state.ship.x, state.ship.y, "#7CE0F9", 44);
      spawnFloatingText(state.ship.x, state.ship.y - 44, "SHIELD BUBBLE ONLINE!", "#7CE0F9");
      spawnExplosion(state.ship.x, state.ship.y, ["#7CE0F9", "#4DA6FF", "#F2EFE9"], 16, 52, 2);
    } else if (kind === "emp") {
      if (state.abilities.empCharges <= 0) return;
      state.abilities.empCharges -= 1;
      state.empFlash = 1.0;
      SFX.empBlast();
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

      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        e.hp -= 12;
        e.hitFlash = 1.0;
        spawnHitSparks(e.x, e.y, "#F9E2AE");
        if (e.hp <= 0) destroyEnemy(j, true);
      }

      for (let k = state.asteroids.length - 1; k >= 0; k--) {
        const a = state.asteroids[k];
        a.hp -= 10;
        if (a.hp <= 0) destroyAsteroid(k);
      }

      if (state.boss && state.phase === "boss" && state.boss.entered) {
        damageBossCoreOrGenerators(22, state.boss.x, state.boss.y, true);
      }
    } else if (kind === "mega") {
      if (state.abilities.megaCharges <= 0 || state.abilities.megaTimer > 0.2) return;
      state.abilities.megaCharges -= 1;
      state.abilities.megaTimer = CONFIG.megaBeamDuration;
      SFX.megaBeam();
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

  // -------------------------------------------------------------------------
  // 6B. PHOTON / QUANTUM TORPEDOES (Limited Ordnance + Rare Hostile Drops)
  // -------------------------------------------------------------------------
  function updateTorpedoUI() {
    const visible = isPlayablePhase() && state.ship.alive;
    const isQuantum = isTitanSelected();
    torpedoBtn.classList.toggle("hidden", !visible);
    torpedoBtn.classList.toggle("quantum", isQuantum);
    torpTypeLabel.textContent = isQuantum ? "QUANTUM" : "PHOTON";
    torpedoCountEl.textContent = String(state.torpedoes);
    torpedoBtn.disabled = state.torpedoes <= 0 || state.torpedoCooldown > 0;
  }

  function launchTorpedo() {
    if (!isPlayablePhase() || !state.ship.alive) return;
    if (state.torpedoes <= 0 || state.torpedoCooldown > 0) return;

    const isQuantum = isTitanSelected();
    state.torpedoes -= 1;
    state.torpedoCooldown = 0.42;

    SFX.torpedoLaunch(isQuantum);
    triggerShake(4, 0.14);

    state.torpedoProjectiles.push({
      x: state.ship.x,
      y: state.ship.y - 34,
      vx: 0,
      vy: -CONFIG.torpedoSpeed,
      isQuantum,
      damage: isQuantum ? 20 : 16,
      splashDamage: isQuantum ? 12 : 10,
      age: 0,
    });

    spawnFloatingText(
      state.ship.x,
      state.ship.y - 46,
      isQuantum ? "QUANTUM TORPEDO!" : "PHOTON TORPEDO!",
      isQuantum ? "#7CE0F9" : "#F39C73"
    );
    updateTorpedoUI();
  }

  torpedoBtn.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    e.preventDefault();
    launchTorpedo();
  });
  torpedoBtn.addEventListener("click", (e) => e.stopPropagation());

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && isPlayablePhase() && state.ship.alive) {
      e.preventDefault();
      launchTorpedo();
    }
  });

  // -------------------------------------------------------------------------
  // 7. HIGH-DPI CANVAS & LAYERED SECTOR BACKGROUNDS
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

  function initSpaceBackground(sectorId = 1) {
    const sec = SECTORS[sectorId] || SECTORS[1];
    state.stars = [];
    state.nebulae = [];

    const starTint =
      sectorId === 3 ? "#b8ffd4" : sectorId === 2 ? "#ffe8cc" : "#d7e8ff";

    const layers = [
      { count: 74, minSpeed: 24, maxSpeed: 42, minSize: 0.7, maxSize: 1.3, alpha: 0.45, color: "#9eb8e8" },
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

    // 6 layered glowing nebula clouds (slow background + mid-speed wisps)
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
  // 8. MISSION START & END LIFECYCLE
  // -------------------------------------------------------------------------
  function startNewMission() {
    const sec = SECTORS[saveData.selectedSector] || SECTORS[1];
    const shieldStats = getShieldStats();

    state.currentSector = sec.id;
    state.phase = "waves";
    state.isTouching = false;
    state.activePointerId = null;
    state.hasFlownThisMission = false;
    state.timeScale = 1.0;
    state.slowMoRemaining = 0;

    state.score = 0;
    state.kills = 0;
    state.crystalsEarnedThisRun = 0;
    state.podsRescued = 0;

    state.waveIndex = 0;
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

    state.abilities.shieldCharges = CONFIG.startingCharges;
    state.abilities.empCharges = CONFIG.startingCharges;
    state.abilities.megaCharges = CONFIG.startingCharges;
    state.abilities.shieldTimer = 0;
    state.abilities.megaTimer = 0;

    state.torpedoes = CONFIG.startingTorpedoes;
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
    state.enemyBullets = [];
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

    initSpaceBackground(sec.id);

    hudShipTag.textContent = isTitanSelected() ? "TITAN-A" : "SIRENA";
    hudSectorTag.textContent = `SEC 0${sec.id}`;

    hangarScreen.classList.remove("visible");
    endScreen.classList.remove("visible", "gameover");
    bossBarWrap.classList.remove("visible");
    redAlertBanner.classList.remove("visible");
    hudTop.classList.remove("hidden");
    verticalGauge.classList.remove("hidden");
    startHint.classList.remove("hidden");

    showWaveBanner(sec.waves[0].kicker, sec.waves[0].title);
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
    const sec = SECTORS[state.currentSector] || SECTORS[1];
    state.phase = victory ? "victory" : "gameover";
    state.isTouching = false;
    state.activePointerId = null;
    state.slowMoRemaining = 0;
    state.abilities.megaTimer = 0;

    let unlockedMsg = "";
    if (victory) {
      SFX.upgradeChime();
      saveData.missionsWon += 1;
      saveData.dilithium += sec.victoryBonus;
      state.crystalsEarnedThisRun += sec.victoryBonus;

      if (sec.id < 3 && saveData.unlockedSector < sec.id + 1) {
        saveData.unlockedSector = sec.id + 1;
        saveData.selectedSector = sec.id + 1;
        unlockedMsg = ` • SECTOR 0${sec.id + 1} UNLOCKED!`;
      }
    }

    if (state.score > saveData.bestScore) {
      saveData.bestScore = state.score;
    }
    persistSave();

    redAlertBanner.classList.remove("visible");
    abilityDock.classList.remove("visible");
    torpedoBtn.classList.add("hidden");
    if (victory) bossBarWrap.classList.remove("visible");

    endScreen.classList.toggle("gameover", !victory);
    endKicker.textContent = victory ? `SECTOR 0${sec.id} // MISSION ACCOMPLISHED` : "HULL BREACH // SIGNAL LOST";
    endTitle.textContent = victory ? "MISSION COMPLETE" : "GAME OVER";
    endSubtitle.textContent = victory
      ? `Sector cleared (+${sec.victoryBonus} ◆ Bonus)${unlockedMsg}`
      : "Return to the Hangar to spend Dilithium on upgrades!";

    finalScore.textContent = state.score.toLocaleString();
    finalKills.textContent = String(state.kills);
    finalCrystals.textContent = `+${state.crystalsEarnedThisRun}`;
    finalPods.textContent = String(state.podsRescued);
    endBankedDilithium.textContent = `◆ ${saveData.dilithium.toLocaleString()}`;

    endScreen.classList.add("visible");
  }

  // -------------------------------------------------------------------------
  // 9. TOUCH & MOUSE CONTROLS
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
    if (!isPlayablePhase() || !state.ship.alive) return;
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
    if (!isPlayablePhase() || !state.ship.alive) return;
    event.preventDefault();
    const pt = getLogicalPoint(event);
    updateShipTargetFromPointer(pt.x, pt.y);
  });

  function handlePointerRelease(event) {
    if (!state.isTouching || event.pointerId !== state.activePointerId) return;
    state.isTouching = false;
    state.activePointerId = null;

    if (isPlayablePhase() && state.ship.alive) {
      state.slowMoRemaining = CONFIG.slowMoDuration;
    }
    updateAbilityDockUI();
  }

  canvas.addEventListener("pointerup", handlePointerRelease);
  canvas.addEventListener("pointercancel", handlePointerRelease);
  canvas.addEventListener("lostpointercapture", handlePointerRelease);
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  // -------------------------------------------------------------------------
  // 10. ENTITY SPAWNERS (Enemies, Asteroids, Pods, 3 Bosses, FX)
  // -------------------------------------------------------------------------
  function spawnEnemy(evt) {
    if (evt.kind === "scout" || evt.kind === "cloaker") {
      const isCloaker = evt.kind === "cloaker";
      state.enemies.push({
        kind: evt.kind,
        x: evt.x,
        baseX: evt.x,
        y: -36,
        vx: evt.vx || 0,
        vy: isCloaker ? 122 : 130,
        pattern: evt.pattern || "sine",
        amp: evt.amp ?? 65,
        freq: evt.freq ?? 2.0,
        targetX: evt.targetX ?? evt.x,
        age: 0,
        cloakPhase: Math.random() * Math.PI * 2,
        opacity: 1,
        radius: 21,
        hp: isCloaker ? 4 : 3,
        maxHp: isCloaker ? 4 : 3,
        scoreValue: isCloaker ? 220 : 150,
        crystalCount: 2,
        fireTimer: randomRange(0.8, 1.5),
        hitFlash: 0,
      });
    } else if (evt.kind === "raider" || evt.kind === "borg") {
      const isBorg = evt.kind === "borg";
      state.enemies.push({
        kind: evt.kind,
        x: evt.x,
        baseX: evt.x,
        y: -46,
        vx: 0,
        vy: isBorg ? 132 : 145,
        hoverY: evt.hoverY ?? 175,
        strafeAmp: evt.strafeAmp ?? 60,
        hoverTime: isBorg ? 6.2 : 5.5,
        age: 0,
        opacity: 1,
        radius: 28,
        hp: isBorg ? 10 : 7,
        maxHp: isBorg ? 10 : 7,
        scoreValue: isBorg ? 450 : 350,
        crystalCount: isBorg ? 4 : 3,
        fireTimer: randomRange(0.85, 1.45),
        hitFlash: 0,
      });
    }
  }

  function spawnAsteroid(evt) {
    state.asteroids.push({
      x: evt.x,
      y: -44,
      vx: evt.vx ?? randomRange(-15, 15),
      vy: evt.vy ?? randomRange(75, 100),
      rot: Math.random() * Math.PI * 2,
      rotSpeed: randomRange(-1.4, 1.4),
      variant: Math.floor(Math.random() * SPRITES.asteroids.length),
      radius: 25,
      hp: 4,
      hitFlash: 0,
    });
  }

  function spawnRescuePod(x) {
    state.pods.push({
      x: clamp(x, 65, LOGICAL_WIDTH - 65),
      y: -36,
      vy: 38,
      driftPhase: Math.random() * Math.PI * 2,
      progress: 0,
      beaming: false,
    });
  }

  function spawnSectorBoss(sectorId) {
    const sec = SECTORS[sectorId] || SECTORS[1];
    bossNameEl.textContent = sec.bossName;
    bossExtraEl.textContent = "";

    if (sec.bossType === "shrike") {
      state.boss = {
        type: "shrike",
        x: LOGICAL_WIDTH / 2,
        y: -95,
        targetY: 162,
        entered: false,
        age: 0,
        hp: 120,
        maxHp: 120,
        hitFlash: 0,
        attackIndex: 0,
        attackTimer: 1.2,
        chargeGlow: 0,
        dyingTimer: 0,
        deathBlastTimer: 0,
      };
    } else if (sec.bossType === "borg_sphere") {
      state.boss = {
        type: "borg_sphere",
        x: LOGICAL_WIDTH / 2,
        y: -105,
        targetY: 170,
        entered: false,
        age: 0,
        turretAngle: 0,
        hp: 165,
        maxHp: 165,
        hitFlash: 0,
        attackIndex: 0,
        attackTimer: 1.1,
        chargeGlow: 0,
        dyingTimer: 0,
        deathBlastTimer: 0,
      };
    } else {
      // Sector 3: Massive Borg Tactical Cube with 4 destructible green shield generators!
      state.boss = {
        type: "borg_cube",
        x: LOGICAL_WIDTH / 2,
        y: -115,
        targetY: 172,
        entered: false,
        age: 0,
        hp: 210,
        maxHp: 210,
        hitFlash: 0,
        shieldFlash: 0,
        attackIndex: 0,
        attackTimer: 1.2,
        chargeGlow: 0,
        dyingTimer: 0,
        deathBlastTimer: 0,
        generators: [
          { ox: -58, oy: -46, hp: 26, maxHp: 26, alive: true, hitFlash: 0 },
          { ox: 58, oy: -46, hp: 26, maxHp: 26, alive: true, hitFlash: 0 },
          { ox: -58, oy: 46, hp: 26, maxHp: 26, alive: true, hitFlash: 0 },
          { ox: 58, oy: 46, hp: 26, maxHp: 26, alive: true, hitFlash: 0 },
        ],
      };
    }

    bossBarWrap.classList.add("visible");
    updateBossHUD();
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
      x: clamp(x, 68, LOGICAL_WIDTH - 68),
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

  // -------------------------------------------------------------------------
  // 11. PHASERS (La Sirena & Wider USS Titan-A), DAMAGE & THRUSTERS
  // -------------------------------------------------------------------------
  function firePhasers() {
    const { x, y, bank } = state.ship;
    const stats = getPhaserStats();
    const titan = isTitanSelected();
    const scaleX = 1 - Math.abs(bank) * 0.14;
    const speed = -CONFIG.phaserSpeed;

    SFX.phaser(titan);

    if (titan) {
      // USS Titan-A: Wider Starfleet saucer phaser spread!
      const rimY = y - 24;
      if (stats.level <= 2) {
        state.phasers.push(
          { x, y: y - 34, vx: 0, vy: speed * 1.04, length: 28, damage: stats.damage },
          { x: x - 24 * scaleX, y: rimY, vx: -42, vy: speed, length: 26, damage: stats.damage * 0.9 },
          { x: x + 24 * scaleX, y: rimY, vx: 42, vy: speed, length: 26, damage: stats.damage * 0.9 }
        );
      } else if (stats.level <= 4) {
        state.phasers.push(
          { x: x - 10 * scaleX, y: y - 34, vx: -12, vy: speed * 1.05, length: 30, damage: stats.damage },
          { x: x + 10 * scaleX, y: y - 34, vx: 12, vy: speed * 1.05, length: 30, damage: stats.damage },
          { x: x - 26 * scaleX, y: rimY, vx: -72, vy: speed, length: 27, damage: stats.damage * 0.95 },
          { x: x + 26 * scaleX, y: rimY, vx: 72, vy: speed, length: 27, damage: stats.damage * 0.95 }
        );
      } else {
        // Lv 5 USS Titan-A: Massive 5-beam saucer spread!
        state.phasers.push(
          { x, y: y - 36, vx: 0, vy: speed * 1.08, length: 32, damage: stats.damage * 1.1 },
          { x: x - 14 * scaleX, y: y - 30, vx: -36, vy: speed * 1.04, length: 28, damage: stats.damage },
          { x: x + 14 * scaleX, y: y - 30, vx: 36, vy: speed * 1.04, length: 28, damage: stats.damage },
          { x: x - 28 * scaleX, y: rimY, vx: -95, vy: speed, length: 26, damage: stats.damage * 0.9 },
          { x: x + 28 * scaleX, y: rimY, vx: 95, vy: speed, length: 26, damage: stats.damage * 0.9 }
        );
      }
    } else {
      // La Sirena: Fires from twin forward prongs!
      const prongX = 20 * scaleX;
      const emitterY = y - 38;
      if (stats.level <= 2) {
        state.phasers.push(
          { x: x - prongX, y: emitterY, vx: 0, vy: speed, length: 26, damage: stats.damage },
          { x: x + prongX, y: emitterY, vx: 0, vy: speed, length: 26, damage: stats.damage }
        );
      } else if (stats.level <= 4) {
        state.phasers.push(
          { x, y: y - 28, vx: 0, vy: speed * 1.05, length: 30, damage: stats.damage * 1.1 },
          { x: x - prongX, y: emitterY, vx: -50, vy: speed, length: 26, damage: stats.damage },
          { x: x + prongX, y: emitterY, vx: 50, vy: speed, length: 26, damage: stats.damage }
        );
      } else {
        state.phasers.push(
          { x: x - 9 * scaleX, y: y - 28, vx: 0, vy: speed * 1.06, length: 30, damage: stats.damage },
          { x: x + 9 * scaleX, y: y - 28, vx: 0, vy: speed * 1.06, length: 30, damage: stats.damage },
          { x: x - prongX, y: emitterY, vx: -78, vy: speed, length: 26, damage: stats.damage },
          { x: x + prongX, y: emitterY, vx: 78, vy: speed, length: 26, damage: stats.damage }
        );
      }
    }

    state.ship.muzzleFlash = 1.0;
  }

  function damagePlayer(amount) {
    if (!state.ship.alive || state.ship.invulnTimer > 0) return;

    // Shield Bubble absorbs hits with a hexagonal cyan ripple!
    if (state.abilities.shieldTimer > 0) {
      SFX.shieldHit();
      spawnHexRipple(state.ship.x, state.ship.y, "#7CE0F9", 46);
      spawnHitSparks(state.ship.x, state.ship.y - 12, "#7CE0F9");
      return;
    }

    state.ship.hp = Math.max(0, state.ship.hp - amount);
    state.ship.invulnTimer = state.ship.invulnDuration;
    state.damageFlash = 1.0;
    SFX.shieldHit();
    triggerShake(8, 0.25);

    // Hexagonal cyan shield impact ripple
    spawnHexRipple(state.ship.x, state.ship.y, state.ship.hp < state.ship.maxHp * 0.3 ? "#E85545" : "#7CE0F9", 44);
    spawnExplosion(state.ship.x, state.ship.y, ["#7CE0F9", "#E85545", "#F2EFE9"], 12, 34, 0, false);

    if (state.ship.hp <= 0) {
      state.ship.alive = false;
      state.isTouching = false;
      state.abilities.megaTimer = 0;
      abilityDock.classList.remove("visible");
      torpedoBtn.classList.add("hidden");

      spawnExplosion(
        state.ship.x,
        state.ship.y,
        ["#F39C73", "#E85545", "#F9E2AE", "#7CE0F9"],
        46,
        90,
        15,
        true
      );
      setTimeout(() => {
        if (!state.ship.alive && state.phase !== "gameover" && state.phase !== "hangar") {
          triggerEndScreen(false);
        }
      }, 900);
    }
  }

  function spawnThrusterParticles(simDt) {
    if (!state.ship.alive) return;
    const { x, y, bank, vy } = state.ship;
    const scaleX = 1 - Math.abs(bank) * 0.14;
    const titan = isTitanSelected();
    const spawnChance = Math.min(1, simDt * 92);
    if (Math.random() > spawnChance) return;

    const boost = vy < -40 ? 1.35 : 1.0;

    if (titan) {
      // Twin warp nacelle trails on USS Titan-A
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
      // Central rear engine + dual outer fin plasma trails on La Sirena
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
  // 12. WAVE DIRECTOR, ENEMIES, ASTEROIDS & 3 SECTOR BOSSES
  // -------------------------------------------------------------------------
  function updateWaveDirector(simDt, rawDt) {
    const sec = SECTORS[state.currentSector] || SECTORS[1];

    if (state.waveBannerTimer > 0) {
      state.waveBannerTimer = Math.max(0, state.waveBannerTimer - rawDt);
      if (state.waveBannerTimer === 0) waveBanner.classList.remove("visible");
    }

    if (state.phase === "waves") {
      const wave = sec.waves[state.waveIndex];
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
        if (state.waveClearDelay >= 1.05) {
          state.waveClearDelay = 0;
          state.waveIndex += 1;

          if (state.waveIndex < sec.waves.length) {
            state.waveTime = 0;
            state.waveEventCursor = 0;
            const nextWave = sec.waves[state.waveIndex];
            showWaveBanner(nextWave.kicker, nextWave.title);
          } else {
            state.phase = "red_alert";
            state.redAlertTimer = CONFIG.redAlertDuration;
            state.redAlertAlarmCooldown = 0;
            alertSubText.textContent = sec.alertText;
            waveBanner.classList.remove("visible");
            redAlertBanner.classList.add("visible");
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
        spawnSectorBoss(sec.id);
      }
    }
  }

  function updateEnemies(simDt) {
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      e.age += simDt;
      e.hitFlash = Math.max(0, e.hitFlash - simDt * 8);

      // Cloaking Romulan ships shimmer smoothly in and out of sight
      if (e.kind === "cloaker") {
        const cycle = Math.sin(e.age * 2.1 + e.cloakPhase);
        e.opacity = cycle < -0.15 ? 0.16 : lerp(0.2, 1.0, clamp((cycle + 0.15) / 0.55, 0, 1));
      }

      if (e.kind === "scout" || e.kind === "cloaker") {
        if (e.pattern === "sine") {
          e.y += e.vy * simDt;
          e.x = clamp(e.baseX + Math.sin(e.age * e.freq) * e.amp, 28, LOGICAL_WIDTH - 28);
        } else if (e.pattern === "v_swoop") {
          e.y += (e.vy + 22) * simDt;
          e.x += (e.targetX - e.x) * Math.min(1, simDt * 1.4);
        } else if (e.pattern === "cross") {
          e.x += e.vx * simDt;
          e.y += (e.vy + 15) * simDt;
        }
      } else if (e.kind === "raider" || e.kind === "borg") {
        if (e.y < e.hoverY) {
          e.y += e.vy * simDt;
        } else if (e.hoverTime > 0) {
          e.hoverTime -= simDt;
          e.x = clamp(e.baseX + Math.sin(e.age * 1.8) * e.strafeAmp, 42, LOGICAL_WIDTH - 42);
        } else {
          e.y += (e.vy + 50) * simDt;
        }
      }

      // Enemy weapons (cloakers only fire when decloaked!)
      if (e.y > 24 && e.y < logicalHeight - 160 && state.ship.alive && e.opacity > 0.55) {
        e.fireTimer -= simDt;
        if (e.fireTimer <= 0) {
          if (e.kind === "scout") {
            fireEnemyShot(e.x, e.y + 18, 0, 290, "romulan");
            e.fireTimer = randomRange(1.55, 2.25);
          } else if (e.kind === "cloaker") {
            fireEnemyShot(e.x - 10, e.y + 18, -22, 305, "cloaker");
            fireEnemyShot(e.x + 10, e.y + 18, 22, 305, "cloaker");
            e.fireTimer = randomRange(1.5, 2.1);
          } else if (e.kind === "raider") {
            const angle = Math.atan2(state.ship.y - e.y, state.ship.x - e.x);
            [-0.18, 0.18].forEach((offset) => {
              fireEnemyShot(e.x, e.y + 22, Math.cos(angle + offset) * 260, Math.sin(angle + offset) * 260, "syndicate");
            });
            e.fireTimer = randomRange(1.65, 2.3);
          } else if (e.kind === "borg") {
            const angle = Math.atan2(state.ship.y - e.y, state.ship.x - e.x);
            [-0.22, 0, 0.22].forEach((offset) => {
              fireEnemyShot(e.x, e.y + 22, Math.cos(angle + offset) * 275, Math.sin(angle + offset) * 275, "borg");
            });
            e.fireTimer = randomRange(1.55, 2.15);
          }
        }
      }

      if (state.ship.alive && dist(state.ship.x, state.ship.y, e.x, e.y) < e.radius + CONFIG.shipHitRadius) {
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
        : e.kind === "scout"
        ? ["#52ff8f", "#F9E2AE", "#F39C73", "#F2EFE9"]
        : ["#E85545", "#F39C73", "#F9E2AE", "#F2EFE9"];

    spawnExplosion(
      e.x,
      e.y,
      palette,
      e.kind === "raider" || e.kind === "borg" ? 28 : 18,
      e.kind === "raider" || e.kind === "borg" ? 58 : 42,
      e.kind === "raider" || e.kind === "borg" ? 5 : 2.5,
      true
    );

    if (awardScore) {
      state.score += e.scoreValue;
      state.kills += 1;
      spawnCrystals(e.x, e.y, e.crystalCount);
      spawnFloatingText(e.x, e.y - 10, `+${e.scoreValue}`, "#F9E2AE");

      // Low-rate rare Torpedo drop from destroyed hostiles
      const dropChance = e.kind === "raider" || e.kind === "borg" ? 0.16 : 0.08;
      if (Math.random() < dropChance) {
        spawnTorpedoPickup(e.x, e.y);
      }
    }

    state.enemies.splice(index, 1);
  }

  function updateAsteroids(simDt) {
    for (let i = state.asteroids.length - 1; i >= 0; i--) {
      const a = state.asteroids[i];
      a.x += a.vx * simDt;
      a.y += a.vy * simDt;
      a.rot += a.rotSpeed * simDt;
      a.hitFlash = Math.max(0, a.hitFlash - simDt * 8);

      if (state.ship.alive && dist(state.ship.x, state.ship.y, a.x, a.y) < a.radius + CONFIG.shipHitRadius) {
        damagePlayer(20);
        destroyAsteroid(i);
        continue;
      }

      if (a.y > logicalHeight + 60 || a.x < -70 || a.x > LOGICAL_WIDTH + 70) {
        state.asteroids.splice(i, 1);
      }
    }
  }

  function destroyAsteroid(index) {
    const a = state.asteroids[index];
    if (!a) return;
    spawnExplosion(a.x, a.y, ["#F39C73", "#9c7e6e", "#F9E2AE"], 16, 40, 3, true);
    state.score += 80;
    if (Math.random() < 0.65) spawnCrystals(a.x, a.y, 1);
    spawnFloatingText(a.x, a.y - 8, "+80", "#F39C73");
    state.asteroids.splice(index, 1);
  }

  // Boss damage routing (handles Borg Tactical Cube's 4 destructible generators!)
  function damageBossCoreOrGenerators(amount, hitX, hitY, isArea = false) {
    const b = state.boss;
    if (!b || state.phase !== "boss" || !b.entered) return false;

    if (b.type === "borg_cube") {
      // Check hits on the 4 corner shield generators first
      let hitGenerator = false;
      for (const gen of b.generators) {
        if (!gen.alive) continue;
        const gx = b.x + gen.ox;
        const gy = b.y + gen.oy;
        if (isArea || dist(hitX, hitY, gx, gy) < 26) {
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
              remaining === 0 ? "SHIELD DOWN! HIT CORE!" : "GENERATOR DESTROYED!",
              "#48ff8d"
            );
            if (remaining === 0) {
              spawnExplosion(b.x, b.y, ["#48ff8d", "#F2EFE9"], 36, 120, 10, true);
            }
          }
          if (!isArea) break;
        }
      }

      if (hitGenerator && !isArea) {
        updateBossHUD();
        return true;
      }

      // Check central Cube core hit
      if (isArea || (Math.abs(hitX - b.x) < 78 && Math.abs(hitY - b.y) < 64)) {
        const activeGens = b.generators.filter((g) => g.alive).length;
        if (activeGens > 0) {
          // Green Borg shield absorbs 85% damage until all 4 generators fall
          b.hp = Math.max(1, b.hp - amount * 0.15);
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

    // Standard hit check for The Shrike & Borg Sphere
    const rx = b.type === "borg_sphere" ? 68 : 84;
    const ry = b.type === "borg_sphere" ? 68 : 48;
    if (isArea || (Math.abs(hitX - b.x) < rx && Math.abs(hitY - b.y) < ry)) {
      b.hp = Math.max(0, b.hp - amount);
      b.hitFlash = 1.0;
      spawnHitSparks(hitX, hitY, b.type === "borg_sphere" ? "#48ff8d" : "#F39C73");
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
    b.dyingTimer = 1.5;
    b.deathBlastTimer = 0;
    state.enemyBullets = [];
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
            : ["#48ff8d", "#7CE0F9", "#F9E2AE", "#F2EFE9"];
        spawnExplosion(
          boss.x + randomRange(-70, 70),
          boss.y + randomRange(-40, 40),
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
        spawnExplosion(boss.x, boss.y, finalPal, 70, 155, 16, true);
        spawnCrystals(boss.x, boss.y, 14);
        state.score += 2500 + state.currentSector * 500;
        state.kills += 1;
        spawnFloatingText(boss.x, boss.y, "BOSS NEUTRALIZED!", "#F9E2AE");
        state.boss = null;
        bossBarWrap.classList.remove("visible");

        setTimeout(() => {
          if (state.ship.alive && state.phase === "boss_dying") {
            triggerEndScreen(true);
          }
        }, 1200);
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

    const phase2 = boss.hp < boss.maxHp * 0.5;
    const sweepSpeed = boss.type === "borg_cube" ? 0.55 : phase2 ? 1.2 : 0.85;
    const sweepAmp = boss.type === "borg_cube" ? 76 : 108;
    boss.x = LOGICAL_WIDTH / 2 + Math.sin(boss.age * sweepSpeed) * sweepAmp;
    boss.y = boss.targetY + Math.sin(boss.age * 1.7) * 12;

    if (boss.type === "borg_sphere") {
      boss.turretAngle += simDt * (phase2 ? 1.4 : 0.95);
    }

    boss.attackTimer -= simDt;
    if (boss.attackTimer <= 0.35 && boss.chargeGlow <= 0.1) boss.chargeGlow = 1.0;

    if (boss.attackTimer <= 0 && state.ship.alive) {
      const pat = boss.attackIndex % 3;
      boss.attackIndex += 1;

      if (boss.type === "shrike") {
        if (pat === 0) {
          [-56, 56].forEach((ox) => {
            fireEnemyShot(boss.x + ox, boss.y + 42, 0, 320, "shrike");
            fireEnemyShot(boss.x + ox, boss.y + 28, ox * 0.45, 295, "shrike");
          });
          boss.attackTimer = phase2 ? 1.15 : 1.5;
        } else if (pat === 1) {
          const shots = phase2 ? 7 : 5;
          for (let s = 0; s < shots; s++) {
            const t = s / (shots - 1) - 0.5;
            const ang = Math.PI / 2 + t * (phase2 ? 1.28 : 1.05);
            fireEnemyShot(boss.x, boss.y + 38, Math.cos(ang) * 265, Math.sin(ang) * 265, "shrike");
          }
          boss.attackTimer = phase2 ? 1.35 : 1.75;
        } else {
          const base = Math.atan2(state.ship.y - (boss.y + 34), state.ship.x - boss.x);
          [-0.22, 0, 0.22].forEach((d) => {
            fireEnemyShot(boss.x, boss.y + 34, Math.cos(base + d) * 305, Math.sin(base + d) * 305, "shrike");
          });
          boss.attackTimer = phase2 ? 1.2 : 1.55;
        }
      } else if (boss.type === "borg_sphere") {
        // Borg Sphere: 4 rotating plasma turrets!
        if (pat === 0 || pat === 2) {
          for (let t = 0; t < 4; t++) {
            const ang = boss.turretAngle + (t * Math.PI) / 2;
            const tx = boss.x + Math.cos(ang) * 58;
            const ty = boss.y + Math.sin(ang) * 58;
            const aim = pat === 0 ? ang : Math.atan2(state.ship.y - ty, state.ship.x - tx);
            fireEnemyShot(tx, ty, Math.cos(aim) * 270, Math.sin(aim) * 270, "borg");
          }
          boss.attackTimer = phase2 ? 0.95 : 1.25;
        } else {
          // 6-way Borg plasma ring
          const shots = phase2 ? 8 : 6;
          for (let s = 0; s < shots; s++) {
            const ang = boss.turretAngle + (s / shots) * Math.PI * 2;
            fireEnemyShot(boss.x, boss.y, Math.cos(ang) * 235, Math.sin(ang) * 235, "borg");
          }
          boss.attackTimer = phase2 ? 1.3 : 1.65;
        }
      } else {
        // Borg Tactical Cube: Generators fire converging green bolts + central core disruptor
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
            fireEnemyShot(boss.x, boss.y + 44, Math.cos(ang) * 265, Math.sin(ang) * 265, "borg");
          }
          boss.attackTimer = 1.45;
        } else {
          [-45, 0, 45].forEach((ox) => {
            fireEnemyShot(boss.x + ox, boss.y + 52, 0, 315, "borg");
          });
          boss.attackTimer = 1.15;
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
      radius: style === "shrike" || style === "borg" ? 6.0 : 5.0,
    });
  }

  // -------------------------------------------------------------------------
  // 13. CRYSTALS, RESCUE PODS & MEGA-PHASER BEAM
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
          state.score += 500;
          state.crystalsEarnedThisRun += 2;
          saveData.dilithium += 2;
          persistSave();
          SFX.transporter();

          state.ship.hp = Math.min(state.ship.maxHp, state.ship.hp + Math.round(state.ship.maxHp * 0.18));
          state.ship.transportGlow = 1.0;

          spawnTransporterShimmer(pod.x, pod.y);
          spawnFloatingText(pod.x, pod.y - 16, "BEAMED ABOARD! +500", "#7CE0F9");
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

    SFX.torpedoImpact();
    spawnExplosion(t.x, t.y, pal, 38, CONFIG.torpedoSplashRadius, 11, false);
    state.shockwaves.push({
      x: t.x,
      y: t.y,
      radius: 10,
      maxRadius: CONFIG.torpedoSplashRadius * 1.25,
      life: 1.0,
      color: t.isQuantum ? "#F2EFE9" : "#F9E2AE",
    });

    // Splash damage to all enemies in blast radius
    for (let j = state.enemies.length - 1; j >= 0; j--) {
      const e = state.enemies[j];
      const d = dist(t.x, t.y, e.x, e.y);
      if (d < CONFIG.torpedoSplashRadius + e.radius) {
        e.hp -= d < 42 ? t.damage : t.splashDamage;
        e.hitFlash = 1.0;
        if (e.hp <= 0) destroyEnemy(j, true);
      }
    }

    // Blast apart nearby asteroids
    for (let k = state.asteroids.length - 1; k >= 0; k--) {
      const a = state.asteroids[k];
      if (dist(t.x, t.y, a.x, a.y) < CONFIG.torpedoSplashRadius + a.radius) {
        a.hp -= t.damage;
        if (a.hp <= 0) destroyAsteroid(k);
      }
    }

    // Heavy damage to boss or Borg Cube generators
    if (state.boss && state.phase === "boss" && state.boss.entered) {
      if (dist(t.x, t.y, state.boss.x, state.boss.y) < CONFIG.torpedoSplashRadius + 75) {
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

      // Gentle Star Trek tracking guidance toward nearest hostile or boss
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

      // Sparkling plasma trail behind the torpedo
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
        if (Math.abs(t.x - state.boss.x) < 82 && Math.abs(t.y - state.boss.y) < 58) {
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

    // Update floating Torpedo Pickups
    const magnet = getMagnetStats();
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
          if (state.torpedoes < CONFIG.maxTorpedoes) {
            state.torpedoes += 1;
            spawnFloatingText(p.x, p.y - 12, "+1 TORPEDO!", "#7CE0F9");
          } else {
            state.score += 250;
            spawnFloatingText(p.x, p.y - 12, "MAX TORPS! +250", "#F9E2AE");
          }
          SFX.torpedoPickup();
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
    const dmgThisFrame = 42 * rawDt;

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
        if (a.hp <= 0) destroyAsteroid(k);
      }
    }

    if (state.boss && state.phase === "boss" && state.boss.entered) {
      const b = state.boss;
      if (b.y < beamBottom && Math.abs(b.x - beamX) < 86 + beamHalfWidth) {
        damageBossCoreOrGenerators(dmgThisFrame * 0.85, beamX, b.y + 30, false);
        if (Math.random() < rawDt * 24) spawnHitSparks(beamX, b.y + 28, "#F39C73");
      }
    }

    if (state.abilities.megaTimer === 0) updateAbilityDockUI();
  }

  // -------------------------------------------------------------------------
  // 14. MAIN SIMULATION UPDATE
  // -------------------------------------------------------------------------
  function update(rawDt) {
    let targetTimeScale = 1.0;
    if (state.slowMoRemaining > 0 && !state.isTouching && isPlayablePhase()) {
      state.slowMoRemaining = Math.max(0, state.slowMoRemaining - rawDt);
      if (state.slowMoRemaining > CONFIG.slowMoRecoveryWindow) {
        targetTimeScale = CONFIG.slowMoScale;
      } else {
        const progress = 1 - state.slowMoRemaining / CONFIG.slowMoRecoveryWindow;
        targetTimeScale = lerp(CONFIG.slowMoScale, 1.0, easeOutCubic(progress));
      }
    }

    const timeBlendSpeed = state.isTouching ? 14 : 11;
    state.timeScale += (targetTimeScale - state.timeScale) * (1 - Math.exp(-timeBlendSpeed * rawDt));

    const simDt = rawDt * state.timeScale;
    state.elapsed += simDt;

    state.shakeTimer = Math.max(0, state.shakeTimer - rawDt);
    if (state.shakeTimer === 0) state.shakePower = 0;
    state.damageFlash = Math.max(0, state.damageFlash - rawDt * 3.5);
    state.empFlash = Math.max(0, state.empFlash - rawDt * 2.8);

    if (state.abilities.shieldTimer > 0) {
      state.abilities.shieldTimer = Math.max(0, state.abilities.shieldTimer - rawDt);
      if (state.abilities.shieldTimer === 0) updateAbilityDockUI();
    }

    for (const neb of state.nebulae) {
      neb.y += neb.speed * simDt;
      if (neb.y - neb.radius > logicalHeight + 40) {
        neb.y = -neb.radius - 40;
        neb.x = randomRange(30, LOGICAL_WIDTH - 30);
      }
    }

    for (const star of state.stars) {
      star.y += star.speed * simDt;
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
        const moveDt = state.isTouching ? rawDt : simDt;
        const moveFactor = 1 - Math.exp(-CONFIG.shipFollowSpeed * moveDt);
        ship.x += (ship.targetX - ship.x) * moveFactor;
        ship.y += (ship.targetY - ship.y) * moveFactor;

        const safeDt = Math.max(rawDt, 0.001);
        ship.vx = (ship.x - prevX) / safeDt;
        ship.vy = (ship.y - prevY) / safeDt;
        ship.bank += (clamp(ship.vx / 480, -1, 1) - ship.bank) * (1 - Math.exp(-12 * rawDt));

        ship.fireCooldown = Math.max(0, ship.fireCooldown - simDt);
        if (state.isTouching && isPlayablePhase() && ship.fireCooldown <= 0) {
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
      updateCrystals(simDt);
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

      // Hit enemies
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

      // Hit asteroids (Sector 2)
      if (!hit) {
        for (let k = state.asteroids.length - 1; k >= 0; k--) {
          const a = state.asteroids[k];
          if (dist(bolt.x, bolt.y, a.x, a.y) < a.radius + 5) {
            a.hp -= bolt.damage;
            a.hitFlash = 1.0;
            spawnHitSparks(bolt.x, bolt.y, "#F39C73");
            hit = true;
            if (a.hp <= 0) destroyAsteroid(k);
            break;
          }
        }
      }

      // Hit Boss / Cube Generators
      if (!hit && state.boss && state.phase === "boss" && state.boss.entered) {
        hit = damageBossCoreOrGenerators(bolt.damage, bolt.x, bolt.y, false);
      }

      if (hit) state.phasers.splice(i, 1);
    }

    // Enemy bullets
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const b = state.enemyBullets[i];
      b.x += b.vx * simDt;
      b.y += b.vy * simDt;

      const hitRadius = state.abilities.shieldTimer > 0 ? 38 : CONFIG.shipHitRadius;
      if (state.ship.alive && dist(b.x, b.y, state.ship.x, state.ship.y) < b.radius + hitRadius) {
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

    const isSlowMo = state.slowMoRemaining > 0 && !state.isTouching && isPlayablePhase();
    if (isSlowMo) {
      modeBadge.classList.add("slow-mo");
      modeBadge.classList.remove("firing");
      modeText.textContent = "SLOW-MO";
      slowMoMeter.classList.add("active");
      const pct = clamp((state.slowMoRemaining / CONFIG.slowMoDuration) * 100, 0, 100);
      slowMoFill.style.width = `${pct.toFixed(1)}%`;
    } else if (state.isTouching && isPlayablePhase()) {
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

    if (state.boss.type === "borg_cube") {
      const alive = state.boss.generators.filter((g) => g.alive).length;
      bossExtraEl.textContent = alive > 0 ? `GENERATORS: ${alive}/4` : "CORE EXPOSED!";
    } else {
      bossExtraEl.textContent = "";
    }
  }

  // -------------------------------------------------------------------------
  // 15. RENDERING (Textures, Drop Shadows, Hex Ripples, Sector FX)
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
    const sec = SECTORS[state.currentSector] || SECTORS[1];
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

    // 2) Rich volumetric layered glowing nebula clouds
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

    // Subtle Sector 3 Borg green energy lattice shimmer
    if (state.currentSector === 3) {
      ctx.save();
      ctx.strokeStyle = `rgba(42, 220, 110, ${(0.055 + 0.025 * Math.sin(state.elapsed * 2)).toFixed(3)})`;
      ctx.lineWidth = 1;
      const offset = (state.elapsed * 36) % 48;
      for (let y = offset; y < logicalHeight; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(LOGICAL_WIDTH, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3) Parallax scrolling stars with subtle cross-glints on bright foreground stars
    for (const star of state.stars) {
      const twinkle = 0.72 + 0.28 * Math.sin(state.elapsed * star.twinkleSpeed + star.twinklePhase);
      ctx.globalAlpha = star.baseAlpha * twinkle;
      ctx.fillStyle = star.color;
      if (star.streak) {
        const streakLen = star.size * (1.8 + 2.4 * state.timeScale);
        ctx.fillRect(star.x - star.size * 0.5, star.y - streakLen * 0.5, star.size, streakLen);
        ctx.fillRect(star.x - star.size * 1.4, star.y - 0.5, star.size * 2.8, 1);
      } else {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // 4) Rescue pods, Dilithium crystals, Torpedo pickups, Touch anchor
    drawRescuePods();
    drawCrystals();
    drawTorpedoPickups();
    if (state.isTouching && isPlayablePhase()) drawTouchAnchor(state.pointerX, state.pointerY);

    // 5) Asteroids (Sector 2)
    drawAsteroids();

    // 6) Shockwaves, Particles & Mega-Phaser Beam
    drawShockwaves();
    drawParticles();
    drawMegaPhaserBeam();

    // 7) Projectiles (Phasers, Photon/Quantum Torpedoes, Enemy fire)
    drawPhasers();
    drawTorpedoes();
    drawEnemyBullets();

    // 8) Enemies & Boss
    drawEnemies();
    if (state.boss) drawBoss(state.boss);

    // 9) Player Ship (La Sirena or USS Titan-A), Shield Bubble & Hex Ripples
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

    const titan = isTitanSelected();
    const scaleX = 1 - Math.abs(ship.bank) * 0.14;
    const rot = ship.bank * 0.075;

    // Thruster flame plumes behind the ship
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(rot);
    ctx.scale(scaleX, 1);
    ctx.globalCompositeOperation = "lighter";

    const flicker = 0.85 + 0.24 * Math.sin(state.elapsed * 48) + Math.random() * 0.12;
    const boost = ship.vy < -30 ? 1.28 : 1.0;
    const flameLen = (20 + (state.isTouching ? 8 : 0)) * flicker * boost;

    if (titan) {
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
      // Main central engine block plume + twin subtle inner fin plasma jets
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

    // Draw high-detail painted CGI sprite with crisp Sky Force-style drop shadow
    const sprite = titan ? SPRITES.titanA : SPRITES.laSirena;
    drawSprite(sprite, ship.x, ship.y, 1.0, rot, scaleX, 1, true);

    // Transporter shimmer aura when beaming a pod aboard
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

    // Bow phaser muzzle flashes
    if (ship.muzzleFlash > 0.05) {
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(rot);
      ctx.scale(scaleX, 1);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = ship.muzzleFlash;
      ctx.fillStyle = "#F9E2AE";
      const pts = titan ? [[-22, -24], [22, -24], [0, -34]] : [[-17, -37], [17, -37]];
      pts.forEach(([mx, my]) => {
        ctx.beginPath();
        ctx.arc(mx, my, 4.5 * ship.muzzleFlash, 0, Math.PI * 2);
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
          : e.kind === "raider"
          ? SPRITES.raider
          : e.kind === "cloaker"
          ? SPRITES.cloaker
          : SPRITES.scout;

      drawSprite(sprite, e.x, e.y, 0.92, 0, 1, e.opacity, e.opacity > 0.4);

      // Subtle cloaking shimmer outline when Romulan ship is cloaked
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

      // White hit flash overlay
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

      // Mini HP bar for heavier damaged enemies
      if ((e.kind === "raider" || e.kind === "borg") && e.hp < e.maxHp) {
        const bw = 38;
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(e.x - bw / 2, e.y - 34, bw, 4);
        ctx.fillStyle = e.kind === "borg" ? "#48ff8d" : "#F39C73";
        ctx.fillRect(e.x - bw / 2, e.y - 34, bw * Math.max(0, e.hp / e.maxHp), 4);
      }
    }
  }

  function drawAsteroids() {
    for (const a of state.asteroids) {
      const sprite = SPRITES.asteroids[a.variant];
      drawSprite(sprite, a.x, a.y, 0.95, a.rot, 1, 1, true);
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

  function drawBoss(boss) {
    if (boss.type === "shrike") {
      drawSprite(SPRITES.shrike, boss.x, boss.y, 0.96, 0, 1, 1, true);

      // Pulsing blood-red central reactor core
      const coreScale = 1 + boss.chargeGlow * 0.65 + 0.1 * Math.sin(state.elapsed * 9);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.shadowColor = "#E85545";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "#E85545";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y + 8, 12 * coreScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F9E2AE";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y + 8, 5.5 * coreScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (boss.type === "borg_sphere") {
      drawSprite(SPRITES.borgSphere, boss.x, boss.y, 1.0, boss.turretAngle * 0.25, 1, 1, true);

      // 4 Rotating Plasma Turrets around the Borg Sphere!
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
        ctx.shadowColor = "#48ff8d";
        ctx.shadowBlur = 12;
        ctx.fillStyle = "#7affab";
        ctx.beginPath();
        ctx.arc(tx, ty, 4.5 + boss.chargeGlow * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (boss.type === "borg_cube") {
      drawSprite(SPRITES.borgCube, boss.x, boss.y, 1.0, 0, 1, 1, true);

      const aliveGens = boss.generators.filter((g) => g.alive).length;

      // Central Cube Core (glows brighter once all 4 generators are destroyed!)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const corePulse = 1 + 0.14 * Math.sin(state.elapsed * 8) + boss.chargeGlow * 0.35;
      ctx.shadowColor = aliveGens > 0 ? "#48ff8d" : "#E85545";
      ctx.shadowBlur = aliveGens > 0 ? 18 : 26;
      ctx.fillStyle = aliveGens > 0 ? "#48ff8d" : "#F39C73";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, (aliveGens > 0 ? 15 : 20) * corePulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F2EFE9";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, 7 * corePulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4 Destructible Corner Shield Generators
      boss.generators.forEach((gen) => {
        const gx = boss.x + gen.ox;
        const gy = boss.y + gen.oy;
        if (gen.alive) {
          ctx.save();
          ctx.shadowColor = "#48ff8d";
          ctx.shadowBlur = 14;
          ctx.fillStyle = gen.hitFlash > 0.2 ? "#F2EFE9" : "#22382c";
          ctx.beginPath();
          ctx.arc(gx, gy, 14, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#5eff9b";
          ctx.beginPath();
          ctx.arc(gx, gy, 7.5, 0, Math.PI * 2);
          ctx.fill();

          // Tiny generator health arc
          ctx.strokeStyle = "#F9E2AE";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(gx, gy, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (gen.hp / gen.maxHp));
          ctx.stroke();
          ctx.restore();
        } else {
          // Charred destroyed generator crater
          ctx.fillStyle = "#090c0b";
          ctx.beginPath();
          ctx.arc(gx, gy, 11, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Hexagonal green Borg shield protecting the core while generators remain!
      if (aliveGens > 0) {
        drawHexagon(
          boss.x,
          boss.y,
          36,
          `rgba(72, 255, 141, ${(0.35 + boss.shieldFlash * 0.55).toFixed(2)})`,
          2.2 + boss.shieldFlash * 1.8
        );
      }
    }

    // White impact flash on boss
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
      ctx.shadowColor = hr.color;
      ctx.shadowBlur = 12;
      drawHexagon(hr.x, hr.y, hr.radius, hr.color, 2.6 * hr.life);
      drawHexagon(hr.x, hr.y, hr.radius * 0.72, "#F2EFE9", 1.2 * hr.life);
    }
    ctx.restore();
  }

  function drawMegaPhaserBeam() {
    if (state.abilities.megaTimer <= 0 || !state.ship.alive) return;
    const fade = Math.min(1, state.abilities.megaTimer / 0.35);
    const pulse = 1 + 0.14 * Math.sin(state.elapsed * 55);
    const x = state.ship.x;
    const bottomY = state.ship.y - 26;
    const outerW = 46 * pulse * fade;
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

    ctx.shadowColor = "#F39C73";
    ctx.shadowBlur = 22;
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

    ctx.shadowColor = "#7CE0F9";
    ctx.shadowBlur = 14;
    ctx.strokeStyle = "rgba(124, 224, 249, 0.92)";
    ctx.lineWidth = 2.2;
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

  function drawPhasers() {
    if (state.phasers.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";

    for (const bolt of state.phasers) {
      ctx.shadowColor = "#F39C73";
      ctx.shadowBlur = 12;
      ctx.strokeStyle = "rgba(243, 156, 115, 0.92)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(bolt.x, bolt.y);
      ctx.lineTo(bolt.x, bolt.y + bolt.length);
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#F9E2AE";
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(bolt.x, bolt.y + 1);
      ctx.lineTo(bolt.x, bolt.y + bolt.length - 2);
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

      // Iconic Star Trek glowing starburst Photon / Quantum Torpedo flare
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

      // Crisp 4-point star flare spikes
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

  function drawTorpedoPickups() {
    if (state.torpedoPickups.length === 0) return;
    for (const p of state.torpedoPickups) {
      const pulse = 1 + 0.14 * Math.sin(state.elapsed * 9 + p.age * 5);
      ctx.save();
      ctx.translate(p.x, p.y);

      // Pulsing LCARS ordnance beacon ring
      ctx.strokeStyle = "#E85545";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 17 * pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Glowing torpedo warhead canister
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

  function drawEnemyBullets() {
    if (state.enemyBullets.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (const b of state.enemyBullets) {
      let outer = "#42ff7b";
      let core = "#e6ffef";
      if (b.style === "syndicate") { outer = "#ff4dc4"; core = "#ffe0f5"; }
      else if (b.style === "cloaker") { outer = "#7CE0F9"; core = "#F2EFE9"; }
      else if (b.style === "shrike") { outer = "#E85545"; core = "#F9E2AE"; }
      else if (b.style === "borg") { outer = "#39ff85"; core = "#e8fff0"; }

      ctx.shadowColor = outer;
      ctx.shadowBlur = 12;
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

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

      ctx.shadowColor = "#F39C73";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#F39C73";
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(6.5, 0);
      ctx.lineTo(0, 10);
      ctx.lineTo(-6.5, 0);
      ctx.closePath();
      ctx.fill();

      ctx.shadowBlur = 0;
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
        ctx.shadowColor = "#7CE0F9";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = "#7CE0F9";
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(pod.x, pod.y, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pod.progress);
        ctx.stroke();
        ctx.restore();
      }

      // Draw high-detail painted CGI Federation Escape Pod sprite
      drawSprite(SPRITES.escapePod, pod.x, pod.y, 1.0, Math.sin(pod.driftPhase) * 0.16, 1, 1, true);

      // Blinking amber distress beacon on top of the pod
      if (Math.sin(state.elapsed * 10) > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "#F39C73";
        ctx.shadowColor = "#F39C73";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(pod.x, pod.y - 4, 3.6, 0, Math.PI * 2);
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
      ctx.fillStyle = ft.color;
      ctx.shadowColor = "#000000";
      ctx.shadowBlur = 4;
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
  // 16. HELPERS & MAIN LOOP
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
