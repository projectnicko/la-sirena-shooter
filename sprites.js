/* =========================================================================
   LA SIRENA — High-Detail Painted CGI Sprite Loader + Drop-Shadow Baker
   Loads the 11 show-accurate Star Trek: Picard transparent PNG sprites and
   pre-bakes crisp black drop-shadow silhouettes for locked 60 FPS gameplay.
   ========================================================================= */

window.SpriteBank = (() => {
  "use strict";

  function makeFallbackCanvas(w, h, color) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.35, 0, Math.PI * 2);
    ctx.fill();
    return c;
  }

  function bakeShadow(img) {
    const s = document.createElement("canvas");
    s.width = img.naturalWidth || img.width;
    s.height = img.naturalHeight || img.height;
    const sctx = s.getContext("2d");
    sctx.drawImage(img, 0, 0, s.width, s.height);
    sctx.globalCompositeOperation = "source-in";
    sctx.fillStyle = "#000000";
    sctx.fillRect(0, 0, s.width, s.height);
    return s;
  }

  function loadSprite(src, targetWidth, fallbackColor) {
    const entry = {
      canvas: makeFallbackCanvas(targetWidth, targetWidth, fallbackColor),
      shadow: null,
      width: targetWidth,
      height: targetWidth,
      ready: false,
    };

    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
      entry.canvas = img;
      entry.width = targetWidth;
      entry.height = Math.round(targetWidth * aspect);
      entry.shadow = bakeShadow(img);
      entry.ready = true;
    };
    img.src = src;
    return entry;
  }

  let bank = null;

  function init() {
    if (bank) return bank;
    const asteroid1 = loadSprite("./sprites/asteroid.png", 66, "#6a554c");
    const asteroid2 = loadSprite("./sprites/asteroid-2.png", 72, "#7d5438");

    bank = {
      laSirena: loadSprite("./sprites/la-sirena.png", 86, "#c8232d"),
      titanA: loadSprite("./sprites/titan-a.png", 86, "#cfd9e8"),
      enterpriseD: loadSprite("./sprites/enterprise-d.png", 96, "#d9d4c7"),
      scout: loadSprite("./sprites/romulan-scout.png", 64, "#2db384"),
      cloaker: loadSprite("./sprites/romulan-cloaker.png", 72, "#46b8cc"),
      raider: loadSprite("./sprites/syndicate-raider.png", 76, "#8c4355"),
      borgInterceptor: loadSprite("./sprites/borg-interceptor.png", 74, "#2d5c42"),
      starfleetReliant: loadSprite("./sprites/starfleet-reliant.png", 72, "#98a8bc"),
      starfleetInquiry: loadSprite("./sprites/starfleet-inquiry.png", 76, "#6c7888"),
      shrike: loadSprite("./sprites/shrike.png", 214, "#262833"),
      borgSphere: loadSprite("./sprites/borg-sphere.png", 168, "#22332a"),
      borgCube: loadSprite("./sprites/borg-cube.png", 184, "#1e2e26"),
      stargazer: loadSprite("./sprites/stargazer.png", 174, "#9fb4d6"),
      excelsiorII: loadSprite("./sprites/excelsior-ii.png", 168, "#a6b8cc"),
      borgSupercube: loadSprite("./sprites/borg-supercube.png", 206, "#182c20"),
      escapePod: loadSprite("./sprites/escape-pod.png", 38, "#dce6f2"),
      asteroids: [asteroid1, asteroid2],
    };
    return bank;
  }

  return { init };
})();
