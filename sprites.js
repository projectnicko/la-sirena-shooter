/* =========================================================================
   LA SIRENA — Pre-Rendered Offscreen Canvas Texture Factory
   Draws high-detail ships, bosses, asteroids, and pods ONCE at startup at 2x
   resolution so the game runs at locked 60 FPS, 100% offline.
   ========================================================================= */

window.SpriteBank = (() => {
  "use strict";

  const SCALE = 2; // Render textures at 2x resolution for razor-sharp Android visuals

  function makeCanvas(w, h, drawFn) {
    const c = document.createElement("canvas");
    c.width = w * SCALE;
    c.height = h * SCALE;
    const ctx = c.getContext("2d");
    ctx.scale(SCALE, SCALE);
    ctx.translate(w / 2, h / 2);
    drawFn(ctx, w, h);

    // Pre-build a crisp black silhouette canvas once so drop shadows cost ~0ms on mobile
    const s = document.createElement("canvas");
    s.width = c.width;
    s.height = c.height;
    const sctx = s.getContext("2d");
    sctx.drawImage(c, 0, 0);
    sctx.globalCompositeOperation = "source-in";
    sctx.fillStyle = "#000000";
    sctx.fillRect(0, 0, s.width, s.height);

    return { canvas: c, shadow: s, width: w, height: h };
  }

  // -------------------------------------------------------------------------
  // 1. SCREEN-ACCURATE LA SIRENA (Pointing Straight Up, Matching Reference Photo)
  // Twin long narrow forward prongs, recessed dark central cockpit with white
  // collar, deep crimson-red metallic hull with bold angular white/silver
  // stripes, outer wing pods, twin sharp rear tail-fins + inner fins flanking
  // dark central rear engine block, and glowing cyan inner vents.
  // -------------------------------------------------------------------------
  function buildLaSirena() {
    return makeCanvas(104, 114, (ctx) => {
      // --- A) Twin Outer Stubby Wing-Mounted Pods (Left & Right) ---
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.scale(side, 1);

        // Dark mount strut connecting pod to prong
        ctx.fillStyle = "#1c202a";
        ctx.fillRect(22, -4, 7, 20);

        // Outer crimson pod body
        const podGrad = ctx.createLinearGradient(26, -12, 39, 18);
        podGrad.addColorStop(0, "#dd282f");
        podGrad.addColorStop(0.55, "#b3161e");
        podGrad.addColorStop(1, "#790d14");
        ctx.fillStyle = podGrad;
        ctx.beginPath();
        ctx.moveTo(27, -14);
        ctx.lineTo(36, -11);
        ctx.lineTo(39, -2);
        ctx.lineTo(38, 17);
        ctx.lineTo(33, 24);
        ctx.lineTo(27, 22);
        ctx.closePath();
        ctx.fill();

        // Silver/white rear cowling on outer pod
        ctx.fillStyle = "#d9dee8";
        ctx.beginPath();
        ctx.moveTo(27, 15);
        ctx.lineTo(38, 15);
        ctx.lineTo(34, 24);
        ctx.lineTo(27, 22);
        ctx.closePath();
        ctx.fill();

        // Bold white angular X/chevron stripe across outer pod
        ctx.strokeStyle = "#f2f4f8";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(28, -9);
        ctx.lineTo(37, 2);
        ctx.moveTo(37, -7);
        ctx.lineTo(28, 7);
        ctx.stroke();

        // Subtle pod outline
        ctx.strokeStyle = "rgba(0,0,0,0.5)";
        ctx.lineWidth = 0.8;
        ctx.strokeRect(27, -11, 11, 26);

        ctx.restore();
      });

      // --- B) Twin Long Narrow Forward Prongs + Sharp Rear Tail-Fins ---
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.scale(side, 1);

        const prongGrad = ctx.createLinearGradient(16, -48, 25, 48);
        prongGrad.addColorStop(0, "#9e141a");
        prongGrad.addColorStop(0.28, "#dc2a31");
        prongGrad.addColorStop(0.65, "#c51a22");
        prongGrad.addColorStop(1, "#8c1118");

        ctx.fillStyle = prongGrad;
        ctx.beginPath();
        ctx.moveTo(19.5, -48); // Sharp forward prong tip
        ctx.lineTo(22.5, -45);
        ctx.lineTo(24.5, -10);
        ctx.lineTo(25, 22);
        ctx.lineTo(23.5, 47); // Sharp rear outer tail-fin tip
        ctx.lineTo(20, 44);
        ctx.lineTo(17.5, 24);
        ctx.lineTo(17, -14);
        ctx.lineTo(18, -45);
        ctx.closePath();
        ctx.fill();

        // White silver rear tail-fin accent
        ctx.fillStyle = "#e6eaf2";
        ctx.beginPath();
        ctx.moveTo(24.2, 24);
        ctx.lineTo(23.2, 46);
        ctx.lineTo(20.5, 42);
        ctx.lineTo(20.8, 24);
        ctx.closePath();
        ctx.fill();

        // Bold angular white markings along forward prong
        ctx.strokeStyle = "#f2f4f8";
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(18, -32);
        ctx.lineTo(23.5, -24);
        ctx.moveTo(23.5, -30);
        ctx.lineTo(18, -20);
        ctx.moveTo(17.5, -8);
        ctx.lineTo(24.5, -3);
        ctx.stroke();

        // Dark gunmetal tip detail on forward phaser prong
        ctx.fillStyle = "#222630";
        ctx.fillRect(18.6, -47, 2.8, 5);

        ctx.restore();
      });

      // --- C) Bright Cyan-Blue Glowing Inner Vents (Tucked Between Hull & Prongs) ---
      ctx.save();
      ctx.shadowColor = "#4de8ff";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#7cf2ff";
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(side * 16.5, -13);
        ctx.lineTo(side * 12.5, -4);
        ctx.lineTo(side * 16.5, 1);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();

      // --- D) Wide Central Crimson-Red Metallic Fuselage ---
      const hullGrad = ctx.createLinearGradient(-18, -22, 18, 28);
      hullGrad.addColorStop(0, "#b8171f");
      hullGrad.addColorStop(0.45, "#e22b33");
      hullGrad.addColorStop(0.8, "#c21922");
      hullGrad.addColorStop(1, "#850e15");

      ctx.fillStyle = hullGrad;
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(8.5, -26);
      ctx.lineTo(11, -13);
      ctx.lineTo(19, -3);
      ctx.lineTo(19, 24);
      ctx.lineTo(14, 28);
      ctx.lineTo(-14, 28);
      ctx.lineTo(-19, 24);
      ctx.lineTo(-19, -3);
      ctx.lineTo(-11, -13);
      ctx.lineTo(-8.5, -26);
      ctx.closePath();
      ctx.fill();

      // Bold angular white/silver cross-hull stripes (matching photo!)
      ctx.fillStyle = "#eef1f7";
      // Forward curved white collar band behind cockpit
      ctx.beginPath();
      ctx.moveTo(-10, -14);
      ctx.lineTo(10, -14);
      ctx.lineTo(12, -5);
      ctx.lineTo(-12, -5);
      ctx.closePath();
      ctx.fill();

      // Horizontal white mid-hull stripe connecting both prongs
      ctx.fillRect(-20, -1, 40, 3.8);
      // Rear horizontal white stripe
      ctx.fillRect(-19, 19.5, 38, 3.2);

      // Diagonal white shoulder accents
      ctx.strokeStyle = "#f2f4f8";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-18, -3);
      ctx.lineTo(-10, -12);
      ctx.moveTo(18, -3);
      ctx.lineTo(10, -12);
      ctx.stroke();

      // Subtle metallic panel seams & dark dorsal vents
      ctx.strokeStyle = "rgba(35, 6, 10, 0.45)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(0, 26);
      ctx.moveTo(-10, 3);
      ctx.lineTo(-10, 24);
      ctx.moveTo(10, 3);
      ctx.lineTo(10, 24);
      ctx.moveTo(-18, 10.5);
      ctx.lineTo(18, 10.5);
      ctx.stroke();

      ctx.fillStyle = "#2b161a";
      [-13, 10].forEach((vx) => {
        ctx.fillRect(vx, 8, 3, 2.5);
        ctx.fillRect(vx, 13, 3, 2.5);
      });

      // --- E) Recessed Dark-Tinted Central Cockpit Module ---
      ctx.fillStyle = "#262b36";
      ctx.beginPath();
      ctx.moveTo(-6.5, -27);
      ctx.quadraticCurveTo(0, -32, 6.5, -27);
      ctx.lineTo(8.5, -14);
      ctx.lineTo(-8.5, -14);
      ctx.closePath();
      ctx.fill();

      // Tinted dark cockpit glass canopy + glossy glint
      const glassGrad = ctx.createLinearGradient(-5, -29, 5, -16);
      glassGrad.addColorStop(0, "#101622");
      glassGrad.addColorStop(0.45, "#2d3b4e");
      glassGrad.addColorStop(1, "#0b1019");
      ctx.fillStyle = glassGrad;
      ctx.beginPath();
      ctx.moveTo(-5, -25.5);
      ctx.quadraticCurveTo(0, -29.5, 5, -25.5);
      ctx.lineTo(6.5, -17.5);
      ctx.lineTo(-6.5, -17.5);
      ctx.closePath();
      ctx.fill();

      // Subtle red bridge frame rib & crisp glass highlight
      ctx.strokeStyle = "#c8232d";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-7, -15.5);
      ctx.quadraticCurveTo(0, -19.5, 7, -15.5);
      ctx.stroke();

      ctx.strokeStyle = "rgba(180, 232, 255, 0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-3.5, -25.5);
      ctx.lineTo(3.5, -25.5);
      ctx.stroke();

      // --- F) Twin Inner Rear Stabilizer Fins + Dark Central Rear Engine Block ---
      [-1, 1].forEach((side) => {
        ctx.fillStyle = "#c91c24";
        ctx.beginPath();
        ctx.moveTo(side * 8.5, 22);
        ctx.lineTo(side * 12, 22);
        ctx.lineTo(side * 10.5, 42);
        ctx.lineTo(side * 8.5, 39);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#e8ecf4";
        ctx.fillRect(side > 0 ? 9.5 : -11, 33, 1.5, 8);
      });

      // Dark gunmetal central rear impulse/warp engine core
      const engGrad = ctx.createLinearGradient(-8, 12, 8, 36);
      engGrad.addColorStop(0, "#3b4250");
      engGrad.addColorStop(0.5, "#1f242e");
      engGrad.addColorStop(1, "#12151c");
      ctx.fillStyle = engGrad;
      ctx.beginPath();
      ctx.moveTo(-3.5, 11);
      ctx.lineTo(3.5, 11);
      ctx.lineTo(7.5, 24);
      ctx.lineTo(6.2, 35);
      ctx.lineTo(-6.2, 35);
      ctx.lineTo(-7.5, 24);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 0.9;
      ctx.stroke();
    });
  }

  // -------------------------------------------------------------------------
  // 2. UNLOCKABLE USS TITAN-A (Classic Round Saucer + Secondary Hull + Twin Nacelles)
  // -------------------------------------------------------------------------
  function buildTitanA() {
    return makeCanvas(108, 124, (ctx) => {
      // --- A) Swept Warp Pylons ---
      ctx.fillStyle = "#8a99b0";
      ctx.beginPath();
      ctx.moveTo(-8, 10);
      ctx.lineTo(-27, 20);
      ctx.lineTo(-27, 30);
      ctx.lineTo(-7, 24);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(8, 10);
      ctx.lineTo(27, 20);
      ctx.lineTo(27, 30);
      ctx.lineTo(7, 24);
      ctx.closePath();
      ctx.fill();

      // --- B) Twin Long Rear Warp Nacelles with Glowing Cyan Grilles ---
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.scale(side, 1);

        const nacGrad = ctx.createLinearGradient(21, 2, 33, 52);
        nacGrad.addColorStop(0, "#dce5f2");
        nacGrad.addColorStop(0.5, "#aebcd0");
        nacGrad.addColorStop(1, "#6f7f96");

        ctx.fillStyle = nacGrad;
        ctx.beginPath();
        ctx.moveTo(22.5, 6);
        ctx.quadraticCurveTo(27, -2, 31.5, 6);
        ctx.lineTo(31, 48);
        ctx.lineTo(27, 54);
        ctx.lineTo(23, 48);
        ctx.closePath();
        ctx.fill();

        // Warm red-amber Bussard collector dome at nacelle tip
        ctx.fillStyle = "#e85545";
        ctx.beginPath();
        ctx.arc(27, 7, 4.1, Math.PI, 0);
        ctx.fill();

        // Bright glowing cyan warp grille along nacelle
        ctx.save();
        ctx.shadowColor = "#4da6ff";
        ctx.shadowBlur = 10;
        ctx.fillStyle = "#7ce0f9";
        ctx.fillRect(25.2, 13, 3.6, 33);
        ctx.restore();

        ctx.restore();
      });

      // --- C) Sleek Secondary Engineering Hull ---
      const secGrad = ctx.createLinearGradient(-11, 0, 11, 40);
      secGrad.addColorStop(0, "#cfd9e8");
      secGrad.addColorStop(0.5, "#a6b5ca");
      secGrad.addColorStop(1, "#6c7b91");
      ctx.fillStyle = secGrad;
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.lineTo(10, -2);
      ctx.lineTo(8, 30);
      ctx.lineTo(0, 40);
      ctx.lineTo(-8, 30);
      ctx.closePath();
      ctx.fill();

      // Subtle cyan deflector dish glow visible at the neck
      ctx.fillStyle = "#7ce0f9";
      ctx.fillRect(-3.5, 4, 7, 3);

      // --- D) Iconic Round Neo-Constitution Saucer Section ---
      const saucerGrad = ctx.createRadialGradient(-6, -24, 4, 0, -18, 34);
      saucerGrad.addColorStop(0, "#f5f8fc");
      saucerGrad.addColorStop(0.55, "#cdd7e6");
      saucerGrad.addColorStop(1, "#8595ad");

      ctx.fillStyle = saucerGrad;
      ctx.beginPath();
      ctx.arc(0, -18, 31, 0, Math.PI * 2);
      ctx.fill();

      // Outer phaser array ring & hull panel lines
      ctx.strokeStyle = "rgba(40, 56, 78, 0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, -18, 25.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, -18, 16, 0, Math.PI * 2);
      ctx.stroke();

      // Radial Starfleet saucer seams
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 9, -18 + Math.sin(a) * 9);
        ctx.lineTo(Math.cos(a) * 30, -18 + Math.sin(a) * 30);
        ctx.stroke();
      }

      // Warm amber-peach phaser strip arcs on forward saucer rim
      ctx.strokeStyle = "#f39c73";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -18, 28, -Math.PI * 0.78, -Math.PI * 0.22);
      ctx.stroke();

      // Twin red impulse engine vents at rear of saucer
      ctx.fillStyle = "#e85545";
      ctx.fillRect(-13, 6, 8, 3);
      ctx.fillRect(5, 6, 8, 3);

      // Bridge dome & glowing cyan navigation lights
      ctx.fillStyle = "#eef4fc";
      ctx.beginPath();
      ctx.arc(0, -18, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#5e728d";
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.fillStyle = "#7ce0f9";
      ctx.beginPath();
      ctx.arc(0, -18, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // -------------------------------------------------------------------------
  // 3. DETAILED ENEMIES (Romulan Scout, Cloaker, Syndicate Raider, Borg Interceptor)
  // -------------------------------------------------------------------------
  function buildRomulanScout(isCloaker = false) {
    return makeCanvas(64, 62, (ctx) => {
      const grad = ctx.createLinearGradient(-26, -20, 26, 24);
      if (isCloaker) {
        grad.addColorStop(0, "#1d5d6e");
        grad.addColorStop(0.5, "#36a6b8");
        grad.addColorStop(1, "#143b4a");
      } else {
        grad.addColorStop(0, "#155742");
        grad.addColorStop(0.5, "#2db384");
        grad.addColorStop(1, "#0f3c2d");
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(8, 9);
      ctx.lineTo(27, -4);
      ctx.lineTo(22, -18);
      ctx.lineTo(8, -9);
      ctx.lineTo(5, -22);
      ctx.lineTo(-5, -22);
      ctx.lineTo(-8, -9);
      ctx.lineTo(-22, -18);
      ctx.lineTo(-27, -4);
      ctx.lineTo(-8, 9);
      ctx.closePath();
      ctx.fill();

      // Feather-style Bird-of-Prey panel lines
      ctx.strokeStyle = "rgba(0,0,0,0.45)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = isCloaker ? "#58d4e8" : "#44d49c";
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.lineTo(5.5, 2);
      ctx.lineTo(0, -11);
      ctx.lineTo(-5.5, 2);
      ctx.closePath();
      ctx.fill();

      // Glowing disruptor vents
      ctx.save();
      ctx.shadowColor = isCloaker ? "#7ce0f9" : "#6dff9c";
      ctx.shadowBlur = 8;
      ctx.fillStyle = isCloaker ? "#a4f4ff" : "#80ffb0";
      ctx.fillRect(-20, -12, 8, 3.2);
      ctx.fillRect(12, -12, 8, 3.2);
      ctx.beginPath();
      ctx.arc(0, 9, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function buildSyndicateRaider() {
    return makeCanvas(76, 72, (ctx) => {
      const grad = ctx.createLinearGradient(-30, -24, 30, 28);
      grad.addColorStop(0, "#382b3f");
      grad.addColorStop(0.5, "#69415e");
      grad.addColorStop(1, "#2a1f30");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 29);
      ctx.lineTo(14, 19);
      ctx.lineTo(32, 6);
      ctx.lineTo(28, -15);
      ctx.lineTo(16, -26);
      ctx.lineTo(-16, -26);
      ctx.lineTo(-28, -15);
      ctx.lineTo(-32, 6);
      ctx.lineTo(-14, 19);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(0,0,0,0.55)";
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Layered armor plating
      ctx.fillStyle = "#9b305c";
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.lineTo(17, 4);
      ctx.lineTo(11, -17);
      ctx.lineTo(-11, -17);
      ctx.lineTo(-17, 4);
      ctx.closePath();
      ctx.fill();

      // Dark cannons
      ctx.fillStyle = "#1c1f2b";
      ctx.fillRect(-22, 7, 5, 13);
      ctx.fillRect(17, 7, 5, 13);

      // Glowing Syndicate core & tips
      ctx.save();
      ctx.shadowColor = "#ff5cd1";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#ff85df";
      ctx.beginPath();
      ctx.arc(0, 3, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-21, 16, 3, 4);
      ctx.fillRect(18, 16, 3, 4);
      ctx.restore();
    });
  }

  function buildBorgInterceptor() {
    return makeCanvas(74, 70, (ctx) => {
      // Angular geometric Borg hull
      ctx.fillStyle = "#1a2420";
      ctx.beginPath();
      ctx.moveTo(0, 28);
      ctx.lineTo(26, 12);
      ctx.lineTo(30, -14);
      ctx.lineTo(14, -26);
      ctx.lineTo(-14, -26);
      ctx.lineTo(-30, -14);
      ctx.lineTo(-26, 12);
      ctx.closePath();
      ctx.fill();

      // Mechanical Borg plating grid
      ctx.strokeStyle = "#31473d";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = "#25332d";
      ctx.fillRect(-18, -16, 14, 14);
      ctx.fillRect(4, -16, 14, 14);
      ctx.fillRect(-12, 2, 24, 12);

      // Glowing emerald Borg conduits
      ctx.save();
      ctx.shadowColor = "#2bff7a";
      ctx.shadowBlur = 10;
      ctx.strokeStyle = "#4aff8c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-22, -8);
      ctx.lineTo(-8, 14);
      ctx.lineTo(8, 14);
      ctx.lineTo(22, -8);
      ctx.stroke();

      ctx.fillStyle = "#8cffb6";
      ctx.beginPath();
      ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // -------------------------------------------------------------------------
  // 4. TEXTURED ASTEROIDS (Sector 2: Ryton Nebula)
  // -------------------------------------------------------------------------
  function buildAsteroid(seed) {
    return makeCanvas(72, 72, (ctx) => {
      const pts = [];
      const sides = 9;
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const r = 24 + Math.sin(seed * 7.1 + i * 2.3) * 5 + Math.cos(seed * 3.7 + i * 4.1) * 3;
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }

      const grad = ctx.createRadialGradient(-9, -9, 3, 2, 2, 32);
      grad.addColorStop(0, "#9c7e6e");
      grad.addColorStop(0.55, "#5a4946");
      grad.addColorStop(1, "#262028");

      ctx.fillStyle = grad;
      ctx.beginPath();
      pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();

      // Subtle amber nebula rim-light
      ctx.strokeStyle = "rgba(243, 156, 115, 0.42)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Textured craters
      ctx.fillStyle = "rgba(20, 14, 18, 0.48)";
      [
        [-8, -5, 5.5],
        [7, 4, 6.5],
        [-3, 11, 4],
        [9, -10, 3.5],
      ].forEach(([cx, cy, cr]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      });
    });
  }

  // -------------------------------------------------------------------------
  // 5. BOSS TEXTURES: THE SHRIKE, BORG SPHERE, BORG TACTICAL CUBE
  // -------------------------------------------------------------------------
  function buildShrike() {
    return makeCanvas(210, 130, (ctx) => {
      const grad = ctx.createLinearGradient(0, -52, 0, 58);
      grad.addColorStop(0, "#2f3547");
      grad.addColorStop(0.5, "#1b1f2b");
      grad.addColorStop(1, "#11131b");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 50);
      ctx.lineTo(22, 25);
      ctx.lineTo(38, 33);
      ctx.lineTo(56, 56);
      ctx.lineTo(90, 12);
      ctx.lineTo(98, -24);
      ctx.lineTo(60, -15);
      ctx.lineTo(46, -46);
      ctx.lineTo(19, -34);
      ctx.lineTo(0, -50);
      ctx.lineTo(-19, -34);
      ctx.lineTo(-46, -46);
      ctx.lineTo(-60, -15);
      ctx.lineTo(-98, -24);
      ctx.lineTo(-90, 12);
      ctx.lineTo(-56, 56);
      ctx.lineTo(-38, 33);
      ctx.lineTo(-22, 25);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 85, 95, 0.35)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Layered armor ridges
      ctx.fillStyle = "#32384c";
      ctx.beginPath();
      ctx.moveTo(0, 38);
      ctx.lineTo(30, 6);
      ctx.lineTo(68, -12);
      ctx.lineTo(36, -30);
      ctx.lineTo(0, -36);
      ctx.lineTo(-36, -30);
      ctx.lineTo(-68, -12);
      ctx.lineTo(-30, 6);
      ctx.closePath();
      ctx.fill();

      // Crimson weapon conduits
      ctx.save();
      ctx.shadowColor = "#e85545";
      ctx.shadowBlur = 12;
      ctx.strokeStyle = "#ff4558";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-56, 51);
      ctx.lineTo(-78, 10);
      ctx.lineTo(-48, -8);
      ctx.moveTo(56, 51);
      ctx.lineTo(78, 10);
      ctx.lineTo(48, -8);
      ctx.stroke();
      ctx.restore();
    });
  }

  function buildBorgSphere() {
    return makeCanvas(168, 168, (ctx) => {
      const r = 68;
      // 3D metallic spherical shading
      const sphereGrad = ctx.createRadialGradient(-20, -22, 8, 0, 0, r);
      sphereGrad.addColorStop(0, "#4e5c57");
      sphereGrad.addColorStop(0.55, "#232d29");
      sphereGrad.addColorStop(1, "#0d1311");

      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Clip intricate Borg plating & emerald lattice inside sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.clip();

      // Geodesic mechanical ribs
      ctx.strokeStyle = "rgba(120, 155, 140, 0.35)";
      ctx.lineWidth = 1.6;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.ellipse(0, 0, r, Math.abs(i) * 18 + 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.abs(i) * 18 + 6, r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Scattered armored hull blocks
      ctx.fillStyle = "rgba(16, 22, 20, 0.65)";
      for (let a = 0; a < 18; a++) {
        const ang = a * 0.72;
        const dist = (a % 3) * 20 + 16;
        ctx.fillRect(Math.cos(ang) * dist - 7, Math.sin(ang) * dist - 6, 14, 12);
      }

      // Glowing emerald Borg interior nodes
      ctx.shadowColor = "#2bff7a";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#48ff8d";
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        ctx.fillRect(Math.cos(ang) * 44 - 3, Math.sin(ang) * 44 - 3, 6, 6);
      }
      ctx.restore();

      // Outer rim glow
      ctx.strokeStyle = "rgba(74, 255, 140, 0.55)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  function buildBorgCube() {
    return makeCanvas(196, 168, (ctx) => {
      const w = 156;
      const h = 132;
      const x0 = -w / 2;
      const y0 = -h / 2;

      // Dark metallic Borg cube body
      const grad = ctx.createLinearGradient(x0, y0, x0 + w, y0 + h);
      grad.addColorStop(0, "#323d38");
      grad.addColorStop(0.5, "#1b2320");
      grad.addColorStop(1, "#0e1412");
      ctx.fillStyle = grad;
      ctx.fillRect(x0, y0, w, h);

      // Deep surface trench greebling
      ctx.strokeStyle = "#0a0e0d";
      ctx.lineWidth = 2;
      for (let gx = x0 + 18; gx < x0 + w; gx += 20) {
        ctx.beginPath();
        ctx.moveTo(gx, y0);
        ctx.lineTo(gx, y0 + h);
        ctx.stroke();
      }
      for (let gy = y0 + 18; gy < y0 + h; gy += 19) {
        ctx.beginPath();
        ctx.moveTo(x0, gy);
        ctx.lineTo(x0 + w, gy);
        ctx.stroke();
      }

      // Armored tactical bulkhead plates
      ctx.fillStyle = "#2b3732";
      [
        [-64, -52, 34, 24],
        [30, -52, 34, 24],
        [-64, 28, 34, 24],
        [30, 28, 34, 24],
        [-22, -46, 44, 18],
        [-22, 28, 44, 18],
      ].forEach(([rx, ry, rw, rh]) => {
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeStyle = "rgba(110, 145, 130, 0.3)";
        ctx.lineWidth = 1;
        ctx.strokeRect(rx, ry, rw, rh);
      });

      // Glowing green Borg energy conduits leading to central core
      ctx.save();
      ctx.shadowColor = "#2bff7a";
      ctx.shadowBlur = 12;
      ctx.strokeStyle = "#48ff8d";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-60, -48);
      ctx.lineTo(0, 0);
      ctx.lineTo(60, -48);
      ctx.moveTo(-60, 48);
      ctx.lineTo(0, 0);
      ctx.lineTo(60, 48);
      ctx.stroke();
      ctx.restore();

      // Cube perimeter frame
      ctx.strokeStyle = "rgba(74, 255, 140, 0.5)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x0, y0, w, h);
    });
  }

  let cache = null;

  function init() {
    if (cache) return cache;
    cache = {
      laSirena: buildLaSirena(),
      titanA: buildTitanA(),
      scout: buildRomulanScout(false),
      cloaker: buildRomulanScout(true),
      raider: buildSyndicateRaider(),
      borgInterceptor: buildBorgInterceptor(),
      asteroids: [buildAsteroid(1), buildAsteroid(2), buildAsteroid(3)],
      shrike: buildShrike(),
      borgSphere: buildBorgSphere(),
      borgCube: buildBorgCube(),
    };
    return cache;
  }

  return { init };
})();
