(function () {
  "use strict";

  window.BW = window.BW || {};
  const { createSurface, px, drawEllipsePx, applyOutline, seededRand } = window.BW.Pix;
  const P = window.BW.Config.PALETTE;

  function makeWoodTile(seed) {
    const { canvas, ctx } = createSurface(32, 32);
    const rng = seededRand(seed);
    px(ctx, 0, 0, 32, 32, "#633821");
    for (let plank = 0; plank < 4; plank++) {
      const y = plank * 8;
      const base = plank % 2 === 0 ? "#704126" : "#61361f";
      px(ctx, 0, y, 32, 7, base);
      px(ctx, 0, y, 32, 1, "#824e2e");
      px(ctx, 0, y + 7, 32, 1, "#452414");
      for (let i = 0; i < 4; i++) {
        px(ctx, Math.floor(rng() * 24), y + 2 + Math.floor(rng() * 4), 4 + Math.floor(rng() * 5), 1, "#522b18");
      }
      const joint = ((plank * 11 + seed * 7) % 24) + 4;
      px(ctx, joint, y, 1, 8, "#452414");
    }
    return canvas;
  }

  function makeStoneTile(isAlt, seed) {
    const { canvas, ctx } = createSurface(32, 32);
    const rng = seededRand(seed);
    const base = isAlt ? "#b38352" : "#c79a66";
    const hi = isAlt ? "#c99963" : "#dbb07c";
    const sh = isAlt ? "#8c6139" : "#9c6e42";
    px(ctx, 0, 0, 32, 32, sh);
    px(ctx, 1, 1, 30, 30, base);
    px(ctx, 1, 1, 30, 2, hi);
    for (let i = 0; i < 6; i++) {
      px(ctx, 3 + Math.floor(rng() * 26), 3 + Math.floor(rng() * 26), 1, 1, rng() > 0.5 ? hi : sh);
    }
    return canvas;
  }

  function makeWallSegment(variant) {
    const { canvas, ctx } = createSurface(32, 64);
    px(ctx, 0, 0, 32, 8, "#291610");
    px(ctx, 0, 8, 32, 34, "#b87f4f");
    px(ctx, 0, 8, 32, 3, "#cf9663");
    if (variant === 1) {
      px(ctx, 4, 16, 8, 4, "#ab7345");
      px(ctx, 18, 26, 9, 4, "#ab7345");
    }
    px(ctx, 0, 42, 32, 22, "#542e1b");
    px(ctx, 0, 42, 32, 2, "#8c542d");
    px(ctx, 0, 44, 32, 1, "#d99d3e");
    px(ctx, 0, 60, 32, 4, "#2e1810");
    return canvas;
  }

  function makePillar() {
    const { canvas, ctx } = createSurface(18, 64);
    px(ctx, 0, 0, 18, 64, "#3b2114");
    px(ctx, 2, 0, 14, 62, "#59321e");
    px(ctx, 3, 2, 4, 58, "#7d4a2c");
    px(ctx, 0, 6, 18, 4, "#f2c65e");
    px(ctx, 0, 42, 18, 3, "#f2c65e");
    return canvas;
  }

  function makeGrandWindow() {
    const { canvas, ctx } = createSurface(64, 64);
    px(ctx, 4, 6, 56, 56, "#3b2114");
    px(ctx, 6, 8, 52, 52, "#d99d3e");
    px(ctx, 8, 10, 48, 48, "#291610");
    drawEllipsePx(ctx, 32, 33, 22, 23, "#d96a21");
    drawEllipsePx(ctx, 32, 33, 17, 18, "#f0a030");
    drawEllipsePx(ctx, 32, 33, 11, 11, "#ffcf5c");
    drawEllipsePx(ctx, 32, 33, 5, 5, "#fff5cc");
    px(ctx, 31, 10, 2, 48, "#6e3418");
    px(ctx, 10, 32, 44, 2, "#6e3418");
    px(ctx, 2, 56, 60, 6, "#4a2919");
    px(ctx, 3, 56, 58, 2, "#f2c65e");
    return canvas;
  }

  function makeDoorSprite(theme) {
    const { canvas, ctx } = createSurface(56, 60);
    px(ctx, 4, 4, 48, 56, "#2b1710");
    px(ctx, 6, 6, 44, 54, "#61361e");
    px(ctx, 7, 7, 42, 2, P.gold);
    px(ctx, 10, 11, 36, 47, theme.wood);
    px(ctx, 12, 13, 15, 42, theme.panel);
    px(ctx, 29, 13, 15, 42, theme.panel);
    px(ctx, 13, 14, 13, 2, theme.highlight);
    px(ctx, 30, 14, 13, 2, theme.highlight);
    px(ctx, 27, 11, 2, 47, "#1f120c");
    px(ctx, 24, 34, 2, 4, P.goldBright);
    px(ctx, 30, 34, 2, 4, P.goldBright);
    px(ctx, 18, 1, 20, 10, "#24130d");
    px(ctx, 19, 2, 18, 8, theme.badgeBg);
    px(ctx, 26, 4, 4, 4, P.goldBright);
    px(ctx, 8, 56, 40, 4, "#875a35");
    return canvas;
  }

  function makeBulletinBoard() {
    const { canvas, ctx } = createSurface(48, 36);
    px(ctx, 0, 0, 48, 36, "#361e13");
    px(ctx, 2, 2, 44, 32, "#7d4b2b");
    px(ctx, 4, 4, 40, 28, "#59351f");
    px(ctx, 7, 7, 11, 14, P.cream);
    px(ctx, 21, 9, 10, 17, "#f0d4a5");
    px(ctx, 34, 7, 8, 12, "#fae9cb");
    px(ctx, 12, 6, 2, 2, P.crimsonLight);
    px(ctx, 25, 8, 2, 2, P.gold);
    return canvas;
  }

  function makeSunsetPainting() {
    const { canvas, ctx } = createSurface(48, 30);
    px(ctx, 0, 0, 48, 30, "#422414");
    px(ctx, 1, 1, 46, 28, P.gold);
    px(ctx, 3, 3, 42, 8, "#c4452b");
    px(ctx, 3, 11, 42, 8, "#e8782c");
    px(ctx, 3, 19, 42, 8, "#3d1e15");
    drawEllipsePx(ctx, 24, 17, 6, 5, "#fff3b8");
    return canvas;
  }

  function makeFountainFrame(frame) {
    const { canvas, ctx } = createSurface(116, 84);
    const cx = 58, cy = 46;
    drawEllipsePx(ctx, cx, cy + 8, 56, 30, "#5e3e27");
    drawEllipsePx(ctx, cx, cy + 4, 55, 29, "#a6794c");
    drawEllipsePx(ctx, cx, cy + 1, 53, 27, "#d9b482");
    drawEllipsePx(ctx, cx, cy, 46, 22, P.goldDark);
    drawEllipsePx(ctx, cx, cy + 1, 44, 20, P.waterDeep);
    drawEllipsePx(ctx, cx, cy + 2, 40, 17, P.waterMid);
    ctx.strokeStyle = frame === 1 ? "#ffeab3" : P.waterLight;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 16 + frame * 8, 7 + frame * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
    px(ctx, cx - 7, cy - 22, 14, 21, "#c99f6d");
    drawEllipsePx(ctx, cx, cy - 22, 18, 8, P.goldDark);
    drawEllipsePx(ctx, cx, cy - 23, 16, 6, P.gold);
    drawEllipsePx(ctx, cx, cy - 23, 12, 4, P.waterLight);
    px(ctx, cx - 2, cy - 35 + (frame === 1 ? -1 : 0), 4, 13, "#e4f7f5");
    px(ctx, cx - 10 - frame, cy - 18, 2, 16, "#b2e3e0");
    px(ctx, cx + 8 + frame, cy - 18, 2, 16, "#b2e3e0");
    return applyOutline(canvas, P.outline);
  }

  function makeBookshelf() {
    const { canvas, ctx } = createSurface(54, 52);
    px(ctx, 1, 1, 52, 50, "#3b2013");
    px(ctx, 3, 3, 48, 46, "#663920");
    px(ctx, 4, 5, 46, 1, P.gold);
    const cols = ["#b53335", "#e08726", "#f0c14b", "#8a4626", "#d9c29c", "#3e694d"];
    for (let s = 0; s < 3; s++) {
      const sy = 8 + s * 13;
      px(ctx, 5, sy, 44, 10, "#29140d");
      for (let x = 7, i = s * 4; x < 45; x += 5, i++) {
        px(ctx, x, sy + 2, 4, 8, cols[i % cols.length]);
      }
      px(ctx, 4, sy + 10, 46, 3, "#784426");
    }
    return applyOutline(canvas, P.outline);
  }

  function makeSofa() {
    const { canvas, ctx } = createSurface(68, 38);
    px(ctx, 4, 3, 60, 16, "#751f24");
    px(ctx, 6, 5, 56, 12, "#a82d35");
    px(ctx, 6, 18, 56, 13, "#751f24");
    px(ctx, 8, 19, 25, 10, "#f0d2a2");
    px(ctx, 35, 19, 25, 10, "#f0d2a2");
    px(ctx, 1, 10, 7, 22, "#4a2919");
    px(ctx, 60, 10, 7, 22, "#4a2919");
    px(ctx, 8, 30, 52, 2, P.gold);
    return applyOutline(canvas, P.outline);
  }

  function makeTeaTable(withCherries) {
    const { canvas, ctx } = createSurface(32, 28);
    px(ctx, 6, 20, 3, 6, "#3b2013");
    px(ctx, 23, 20, 3, 6, "#3b2013");
    drawEllipsePx(ctx, 16, 12, 14, 9, "#8f542d");
    drawEllipsePx(ctx, 16, 10, 12, 7, "#b5743f");
    drawEllipsePx(ctx, 16, 10, 7, 4, P.cream);
    px(ctx, 10, 5, 5, 5, P.gold);
    px(ctx, 19, 8, 3, 3, P.creamBright);
    if (withCherries) {
      px(ctx, 14, 11, 5, 3, "#e83535");
      px(ctx, 16, 10, 2, 1, "#ff998c");
    }
    return applyOutline(canvas, P.outline);
  }

  function makeBench() {
    const { canvas, ctx } = createSurface(56, 28);
    px(ctx, 5, 19, 4, 7, "#361d12");
    px(ctx, 47, 19, 4, 7, "#361d12");
    px(ctx, 2, 8, 52, 12, "#7a4728");
    px(ctx, 5, 10, 46, 8, "#a82d35");
    px(ctx, 5, 19, 46, 1, P.gold);
    return applyOutline(canvas, P.outline);
  }

  function makeOttoman() {
    const { canvas, ctx } = createSurface(18, 18);
    drawEllipsePx(ctx, 9, 10, 7, 5, "#6e1d22");
    drawEllipsePx(ctx, 9, 8, 7, 5, "#b53335");
    px(ctx, 8, 7, 2, 1, P.goldBright);
    return applyOutline(canvas, P.outline);
  }

  function makeLectern() {
    const { canvas, ctx } = createSurface(24, 32);
    px(ctx, 5, 25, 14, 4, "#3b2013");
    px(ctx, 9, 12, 6, 14, "#663a21");
    px(ctx, 3, 6, 18, 9, "#4d2a19");
    px(ctx, 5, 6, 6, 6, P.cream);
    px(ctx, 13, 6, 6, 6, "#f0d7ac");
    px(ctx, 17, 12, 3, 2, P.goldBright);
    return applyOutline(canvas, P.outline);
  }

  function makeFloorLantern(frame) {
    const { canvas, ctx } = createSurface(18, 34);
    px(ctx, 4, 28, 10, 4, "#402617");
    px(ctx, 8, 13, 2, 15, P.goldDark);
    px(ctx, 5, 5, 8, 9, "#2e1a12");
    px(ctx, 6, 6, 6, 7, frame === 0 ? "#f29d35" : "#ffbd4a");
    px(ctx, 7, 7, 4, 5, "#fff0ad");
    px(ctx, 4, 3, 10, 3, "#3b2114");
    return applyOutline(canvas, P.outline);
  }

  function makeSconce(frame) {
    const { canvas, ctx } = createSurface(12, 18);
    px(ctx, 4, 10, 4, 6, "#54301b");
    px(ctx, 4, 2, 4, 6, frame === 0 ? "#eb8026" : "#ffa834");
    px(ctx, 5, 3, 2, 4, "#ffef9e");
    return canvas;
  }

  function makePlant(variant) {
    const { canvas, ctx } = createSurface(24, 32);
    px(ctx, 6, 22, 12, 8, "#9e4928");
    px(ctx, 5, 20, 14, 3, "#bd5c33");
    drawEllipsePx(ctx, 12, 12 + (variant % 2), 7, 6, P.leafDark);
    drawEllipsePx(ctx, 10, 10, 5, 4, P.leafMid);
    drawEllipsePx(ctx, 13, 9, 4, 3, P.leafLight);
    return applyOutline(canvas, P.outline);
  }

  // ===== НОВЫЙ УЮТНЫЙ ИНТЕРЬЕР ЛОББИ v2 И ЛИЧНЫХ КОМНАТ =====
  function makeFireplace(frame) {
    const { canvas, ctx } = createSurface(32, 54);
    px(ctx, 2, 4, 28, 48, "#5c3b28");
    px(ctx, 4, 6, 24, 44, "#7d543a");
    px(ctx, 0, 2, 32, 6, "#3d2214");
    px(ctx, 2, 2, 28, 2, P.gold);
    // Топка
    px(ctx, 7, 22, 18, 24, "#1c0e0b");
    px(ctx, 9, 36, 14, 8, "#5e331c");
    px(ctx, 10, 30 + (frame ? -2 : 0), 12, 10, "#e65c1e");
    px(ctx, 12, 26 + (frame ? 1 : -1), 8, 12, "#ffae2b");
    px(ctx, 14, 32, 4, 6, "#fff2a6");
    return applyOutline(canvas, P.outline);
  }

  function makeBarCounter() {
    const { canvas, ctx } = createSurface(88, 36);
    px(ctx, 2, 8, 84, 26, "#4d2a19");
    px(ctx, 4, 10, 80, 22, "#6b3b22");
    px(ctx, 0, 4, 88, 7, "#a66c38");
    px(ctx, 2, 4, 84, 2, "#f2c65e");
    // Кофемашина, кружки и чайник
    px(ctx, 10, 0, 12, 8, P.goldDark);
    px(ctx, 12, 1, 8, 4, P.goldBright);
    px(ctx, 32, 1, 5, 5, P.cream);
    px(ctx, 44, 2, 5, 4, P.creamBright);
    px(ctx, 64, 0, 7, 7, P.gold);
    return applyOutline(canvas, P.outline);
  }

  function makeBarStool() {
    const { canvas, ctx } = createSurface(16, 18);
    px(ctx, 7, 9, 2, 7, "#3b2013");
    px(ctx, 4, 15, 8, 2, "#29140d");
    drawEllipsePx(ctx, 8, 7, 6, 4, "#a82d35");
    drawEllipsePx(ctx, 8, 6, 4, 2, "#d95b4e");
    return applyOutline(canvas, P.outline);
  }

  function makeGramophone() {
    const { canvas, ctx } = createSurface(26, 34);
    px(ctx, 4, 20, 18, 12, "#4f2c1a");
    px(ctx, 6, 18, 14, 4, "#854d2b");
    px(ctx, 8, 16, 10, 2, "#1c1310"); // виниловая пластинка
    px(ctx, 14, 9, 2, 9, P.goldDark);
    drawEllipsePx(ctx, 13, 8, 9, 6, P.gold);
    drawEllipsePx(ctx, 12, 8, 6, 4, P.goldBright);
    drawEllipsePx(ctx, 11, 8, 3, 2, "#6e4214");
    return applyOutline(canvas, P.outline);
  }

  function makeDisplayCase() {
    const { canvas, ctx } = createSurface(48, 36);
    px(ctx, 2, 14, 44, 20, "#472515");
    px(ctx, 4, 16, 40, 16, "#754126");
    // Стеклянный колпак
    px(ctx, 4, 3, 40, 14, "rgba(180,225,235,0.45)");
    px(ctx, 4, 3, 40, 2, P.gold);
    // Каменная маска (пасхалка) и золотая стрела
    px(ctx, 10, 6, 9, 10, "#9ba3ab");
    px(ctx, 12, 9, 2, 2, "#1f1816");
    px(ctx, 15, 9, 2, 2, "#1f1816");
    px(ctx, 26, 8, 14, 2, P.goldBright);
    px(ctx, 36, 6, 4, 6, P.gold);
    return applyOutline(canvas, P.outline);
  }

  function makeGlobeStand() {
    const { canvas, ctx } = createSurface(24, 32);
    px(ctx, 7, 25, 10, 4, "#3b2013");
    px(ctx, 11, 18, 2, 8, P.goldDark);
    drawEllipsePx(ctx, 12, 11, 8, 8, "#3e7894");
    px(ctx, 8, 9, 4, 4, "#63a356");
    px(ctx, 13, 12, 4, 3, "#c49c54");
    px(ctx, 11, 3, 2, 1, P.goldBright);
    return applyOutline(canvas, P.outline);
  }

  function makeCoatRack() {
    const { canvas, ctx } = createSurface(18, 36);
    px(ctx, 5, 30, 8, 3, "#361d12");
    px(ctx, 8, 6, 2, 25, "#6b3e22");
    px(ctx, 4, 8, 10, 2, "#8f542d");
    px(ctx, 3, 10, 5, 10, "#8f2e2b");
    px(ctx, 10, 10, 5, 9, "#2e314d");
    return applyOutline(canvas, P.outline);
  }

  function makeTeaLamp() {
    const { canvas, ctx } = createSurface(20, 26);
    px(ctx, 3, 14, 14, 10, "#59301b");
    px(ctx, 8, 9, 4, 6, P.goldDark);
    px(ctx, 5, 3, 10, 7, "#ffcf66");
    px(ctx, 6, 4, 8, 5, "#fff4c2");
    return applyOutline(canvas, P.outline);
  }

  function makeBed() {
    const { canvas, ctx } = createSurface(60, 48);
    px(ctx, 2, 4, 56, 42, "#4a2716");
    px(ctx, 4, 6, 52, 10, "#f5ead6"); // подушка
    px(ctx, 4, 16, 52, 26, "#a32e35"); // одеяло
    px(ctx, 4, 16, 52, 4, "#f2c65e");
    px(ctx, 2, 2, 56, 6, "#361c10");
    return applyOutline(canvas, P.outline);
  }

  function makeDesk() {
    const { canvas, ctx } = createSurface(66, 36);
    px(ctx, 2, 8, 62, 24, "#59311b");
    px(ctx, 4, 6, 58, 10, "#8c542d");
    px(ctx, 10, 8, 16, 6, P.cream);
    px(ctx, 38, 2, 14, 10, "#2b2430");
    px(ctx, 40, 4, 10, 6, "#7ab0bd");
    return applyOutline(canvas, P.outline);
  }

  function makeWardrobe() {
    const { canvas, ctx } = createSurface(44, 52);
    px(ctx, 2, 2, 40, 48, "#472515");
    px(ctx, 4, 6, 17, 40, "#754126");
    px(ctx, 23, 6, 17, 40, "#754126");
    px(ctx, 18, 24, 2, 4, P.goldBright);
    px(ctx, 24, 24, 2, 4, P.goldBright);
    return applyOutline(canvas, P.outline);
  }

  function makeMirror() {
    const { canvas, ctx } = createSurface(36, 46);
    px(ctx, 4, 2, 28, 42, P.goldDark);
    px(ctx, 6, 4, 24, 38, P.goldBright);
    px(ctx, 9, 7, 18, 32, "#7ab3bd");
    px(ctx, 11, 9, 5, 22, "#c8f2f5");
    return applyOutline(canvas, P.outline);
  }

  function makeThemeProp(kind) {
    const { canvas, ctx } = createSurface(36, 34);
    if (kind === "marineDesk") {
      px(ctx, 2, 10, 32, 20, "#2c344d");
      px(ctx, 4, 8, 28, 8, "#4a587a");
      px(ctx, 10, 4, 10, 7, "#f0f4ff");
      px(ctx, 24, 12, 6, 4, P.gold);
    } else if (kind === "cameraTable") {
      px(ctx, 4, 12, 28, 18, "#6e4426");
      px(ctx, 8, 6, 12, 8, "#292221");
      px(ctx, 11, 8, 4, 4, "#92d4e0");
      px(ctx, 22, 10, 6, 5, P.cream);
    } else if (kind === "tarotTable") {
      drawEllipsePx(ctx, 18, 18, 15, 11, "#7d1f1d");
      drawEllipsePx(ctx, 18, 16, 13, 9, "#c43d2b");
      px(ctx, 10, 13, 5, 7, P.goldBright);
      px(ctx, 18, 12, 5, 7, P.cream);
    } else if (kind === "easel") {
      px(ctx, 16, 2, 4, 30, "#663c20");
      px(ctx, 6, 28, 24, 3, "#4a2a16");
      px(ctx, 8, 5, 20, 18, P.cream);
      px(ctx, 10, 8, 16, 12, "#4da66d");
      px(ctx, 14, 12, 6, 5, "#f0584a");
    } else if (kind === "fencingRack") {
      px(ctx, 4, 24, 28, 6, "#3b4252");
      px(ctx, 10, 4, 2, 22, "#e8f0ff");
      px(ctx, 18, 4, 2, 22, "#ffffff");
      px(ctx, 25, 6, 2, 20, "#c8d6ed");
      px(ctx, 8, 14, 20, 2, P.gold);
    } else if (kind === "sandCushion") {
      drawEllipsePx(ctx, 18, 20, 14, 9, "#c98532");
      drawEllipsePx(ctx, 18, 18, 12, 7, "#ffd27a");
      px(ctx, 12, 16, 4, 3, "#362b26");
    } else {
      // candelabra
      px(ctx, 12, 26, 12, 5, P.goldDark);
      px(ctx, 16, 10, 4, 18, P.gold);
      px(ctx, 8, 12, 20, 3, P.gold);
      px(ctx, 8, 6, 3, 6, P.cream);
      px(ctx, 16, 4, 3, 6, P.cream);
      px(ctx, 24, 6, 3, 6, P.cream);
      px(ctx, 9, 3, 2, 3, "#ffbb33");
      px(ctx, 17, 1, 2, 3, "#ffbb33");
      px(ctx, 25, 3, 2, 3, "#ffbb33");
    }
    return applyOutline(canvas, P.outline);
  }

  function makeObjectIcon(kind) {
    const { canvas, ctx } = createSurface(32, 32);
    px(ctx, 0, 0, 32, 32, "#24140e");
    px(ctx, 2, 2, 28, 28, "#472515");
    if (kind === "fountain") {
      drawEllipsePx(ctx, 16, 20, 11, 6, "#c99f6d");
      drawEllipsePx(ctx, 16, 19, 9, 4, P.waterMid);
      px(ctx, 15, 6, 2, 12, "#e8f8f5");
    } else if (kind === "gramophone") {
      px(ctx, 8, 18, 16, 9, "#6e3d22");
      drawEllipsePx(ctx, 16, 11, 8, 5, P.goldBright);
    } else if (kind === "mirror") {
      px(ctx, 8, 4, 16, 24, P.gold);
      px(ctx, 10, 6, 12, 20, "#7ab3bd");
    } else if (kind === "display") {
      px(ctx, 6, 14, 20, 12, "#754126");
      px(ctx, 10, 7, 12, 7, "#c7d3db");
    } else if (kind === "board") {
      px(ctx, 5, 6, 22, 20, "#7d4b2b");
      px(ctx, 9, 10, 6, 8, P.cream);
      px(ctx, 17, 11, 6, 9, "#f0d4a5");
    } else {
      const col = kind === "door_story" ? "#a82d35" : kind === "door_roguelike" ? "#d97a20" : kind === "door_pvp" ? "#8c2c24" : "#7a4a2a";
      px(ctx, 8, 5, 16, 22, P.gold);
      px(ctx, 10, 7, 12, 18, col);
      px(ctx, 15, 7, 2, 18, "#2b160f");
    }
    ctx.strokeStyle = "#b57c32";
    ctx.strokeRect(0.5, 0.5, 31, 31);
    return canvas;
  }

  function buildAllEnvironment() {
    return {
      woodTiles: [makeWoodTile(101), makeWoodTile(202), makeWoodTile(303)],
      stoneTiles: [makeStoneTile(false, 404), makeStoneTile(true, 505)],
      wallSegments: [makeWallSegment(0), makeWallSegment(1)],
      pillar: makePillar(),
      grandWindow: makeGrandWindow(),
      doors: {
        story: makeDoorSprite({ wood: "#6e1f24", panel: "#9c2d33", highlight: "#cf574f", badgeBg: "#6e1f24" }),
        roguelike: makeDoorSprite({ wood: "#703c17", panel: "#a85d22", highlight: "#d98c36", badgeBg: "#804016" }),
        pvp: makeDoorSprite({ wood: "#591e1a", panel: "#8f3229", highlight: "#c45743", badgeBg: "#5c1b18" }),
        personal: makeDoorSprite({ wood: "#4f3220", panel: "#7a4e32", highlight: "#ad7449", badgeBg: "#4a2e1d" }),
      },
      bulletinBoard: makeBulletinBoard(),
      sunsetPainting: makeSunsetPainting(),
      fountainFrames: [makeFountainFrame(0), makeFountainFrame(1), makeFountainFrame(2)],
      bookshelf: makeBookshelf(),
      sofa: makeSofa(),
      teaTable: makeTeaTable(false),
      cherryTable: makeTeaTable(true),
      bench: makeBench(),
      ottoman: makeOttoman(),
      lectern: makeLectern(),
      lanternFrames: [makeFloorLantern(0), makeFloorLantern(1)],
      sconceFrames: [makeSconce(0), makeSconce(1)],
      plants: [makePlant(0), makePlant(1)],
      fireplaceFrames: [makeFireplace(0), makeFireplace(1)],
      barCounter: makeBarCounter(),
      barStool: makeBarStool(),
      gramophone: makeGramophone(),
      displayCase: makeDisplayCase(),
      globeStand: makeGlobeStand(),
      coatRack: makeCoatRack(),
      teaLamp: makeTeaLamp(),
      bed: makeBed(),
      desk: makeDesk(),
      wardrobe: makeWardrobe(),
      mirror: makeMirror(),
      marineDesk: makeThemeProp("marineDesk"),
      cameraTable: makeThemeProp("cameraTable"),
      tarotTable: makeThemeProp("tarotTable"),
      easel: makeThemeProp("easel"),
      fencingRack: makeThemeProp("fencingRack"),
      sandCushion: makeThemeProp("sandCushion"),
      candelabra: makeThemeProp("candelabra"),
      icons: {
        fountain: makeObjectIcon("fountain"),
        board: makeObjectIcon("board"),
        gramophone: makeObjectIcon("gramophone"),
        mirror: makeObjectIcon("mirror"),
        display: makeObjectIcon("display"),
        door_story: makeObjectIcon("door_story"),
        door_roguelike: makeObjectIcon("door_roguelike"),
        door_pvp: makeObjectIcon("door_pvp"),
        door_personal: makeObjectIcon("door_personal"),
      },
    };
  }

  window.BW.EnvSprites = { build: buildAllEnvironment };
})();