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
        const gx = Math.floor(rng() * 24);
        const gw = 4 + Math.floor(rng() * 6);
        px(ctx, gx, y + 2 + Math.floor(rng() * 4), gw, 1, plank % 2 === 0 ? "#5a321c" : "#522b18");
      }
      const joint = ((plank * 11 + seed * 7) % 24) + 4;
      px(ctx, joint, y, 1, 8, "#452414");
      px(ctx, joint - 2, y + 2, 1, 1, "#2b160d");
      px(ctx, joint + 2, y + 5, 1, 1, "#2b160d");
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
    px(ctx, 1, 1, 2, 30, hi);
    px(ctx, 4, 4, 24, 1, sh);
    px(ctx, 4, 27, 24, 1, hi);
    for (let i = 0; i < 7; i++) {
      const rx = 3 + Math.floor(rng() * 26);
      const ry = 3 + Math.floor(rng() * 26);
      px(ctx, rx, ry, 1, 1, rng() > 0.5 ? hi : sh);
    }
    return canvas;
  }

  function makeWallSegment(variant) {
    const { canvas, ctx } = createSurface(32, 64);
    px(ctx, 0, 0, 32, 8, "#291610");
    px(ctx, 0, 6, 32, 2, "#4a2b1c");
    px(ctx, 0, 8, 32, 34, "#b87f4f");
    px(ctx, 0, 8, 32, 3, "#cf9663");
    px(ctx, 0, 38, 32, 4, "#9c663b");
    if (variant === 1) {
      px(ctx, 4, 16, 8, 4, "#ab7345");
      px(ctx, 18, 26, 9, 4, "#ab7345");
    }
    px(ctx, 0, 42, 32, 22, "#542e1b");
    px(ctx, 0, 42, 32, 2, "#8c542d");
    px(ctx, 0, 44, 32, 1, "#d99d3e");
    for (let x = 2; x < 32; x += 10) {
      px(ctx, x, 47, 8, 12, "#452414");
      px(ctx, x + 1, 48, 6, 10, "#5f351e");
      px(ctx, x + 1, 48, 6, 1, "#7d492b");
    }
    px(ctx, 0, 60, 32, 4, "#2e1810");
    px(ctx, 0, 60, 32, 1, "#6b3d24");
    return canvas;
  }

  function makePillar() {
    const { canvas, ctx } = createSurface(18, 64);
    px(ctx, 0, 0, 18, 64, "#3b2114");
    px(ctx, 2, 0, 14, 62, "#59321e");
    px(ctx, 3, 2, 4, 58, "#7d4a2c");
    px(ctx, 0, 6, 18, 4, "#c99136");
    px(ctx, 1, 7, 16, 2, "#f2c65e");
    px(ctx, 0, 42, 18, 3, "#c99136");
    px(ctx, 1, 43, 16, 1, "#f2c65e");
    px(ctx, 0, 58, 18, 6, "#2e1911");
    px(ctx, 1, 58, 16, 2, "#80502f");
    return canvas;
  }

  function makeGrandWindow() {
    const { canvas, ctx } = createSurface(64, 64);
    px(ctx, 4, 6, 56, 56, "#3b2114");
    px(ctx, 6, 8, 52, 52, "#d99d3e");
    px(ctx, 8, 10, 48, 48, "#291610");
    drawEllipsePx(ctx, 32, 33, 22, 23, "#d96a21");
    drawEllipsePx(ctx, 32, 33, 17, 18, "#f0a030");
    drawEllipsePx(ctx, 32, 33, 12, 12, "#ffcf5c");
    drawEllipsePx(ctx, 32, 33, 6, 6, "#fff5cc");
    px(ctx, 31, 10, 2, 48, "#6e3418");
    px(ctx, 10, 32, 44, 2, "#6e3418");
    for (let i = -15; i <= 15; i++) {
      px(ctx, 32 + i, 33 + Math.round(i * 0.8), 1, 1, "#7d3d1b");
      px(ctx, 32 + i, 33 - Math.round(i * 0.8), 1, 1, "#7d3d1b");
    }
    px(ctx, 2, 56, 60, 6, "#4a2919");
    px(ctx, 3, 56, 58, 2, "#f2c65e");
    px(ctx, 0, 61, 64, 3, "#2b160f");
    return canvas;
  }

  function makeDoorSprite(theme) {
    const { canvas, ctx } = createSurface(56, 60);
    px(ctx, 4, 4, 48, 56, "#2b1710");
    px(ctx, 6, 6, 44, 54, "#61361e");
    px(ctx, 7, 7, 42, 2, P.gold);
    px(ctx, 6, 6, 2, 54, "#8a5229");
    px(ctx, 48, 6, 2, 54, "#402213");
    px(ctx, 10, 11, 36, 47, theme.wood);
    px(ctx, 12, 13, 15, 42, theme.panel);
    px(ctx, 29, 13, 15, 42, theme.panel);
    px(ctx, 13, 14, 13, 2, theme.highlight);
    px(ctx, 30, 14, 13, 2, theme.highlight);
    px(ctx, 13, 35, 13, 1, theme.highlight);
    px(ctx, 30, 35, 13, 1, theme.highlight);
    px(ctx, 27, 11, 2, 47, "#1f120c");
    px(ctx, 24, 34, 2, 4, P.gold);
    px(ctx, 24, 34, 1, 2, P.goldBright);
    px(ctx, 30, 34, 2, 4, P.gold);
    px(ctx, 30, 34, 1, 2, P.goldBright);
    px(ctx, 18, 1, 20, 10, "#24130d");
    px(ctx, 19, 2, 18, 8, theme.badgeBg);
    px(ctx, 20, 3, 16, 1, P.goldBright);
    if (theme.icon === "star") {
      px(ctx, 27, 3, 2, 6, P.goldBright);
      px(ctx, 25, 5, 6, 2, P.gold);
    } else if (theme.icon === "portal") {
      px(ctx, 25, 4, 6, 4, P.gold);
      px(ctx, 26, 5, 4, 2, "#381c0f");
      px(ctx, 27, 5, 2, 2, P.goldBright);
    } else if (theme.icon === "swords") {
      px(ctx, 25, 4, 2, 2, P.goldBright);
      px(ctx, 27, 5, 2, 2, P.cream);
      px(ctx, 29, 4, 2, 2, P.goldBright);
      px(ctx, 25, 7, 2, 1, P.amber);
      px(ctx, 29, 7, 2, 1, P.amber);
    } else {
      px(ctx, 26, 4, 4, 2, P.goldBright);
      px(ctx, 25, 6, 6, 3, P.gold);
      px(ctx, 27, 7, 2, 1, "#24130d");
    }
    px(ctx, 8, 56, 40, 4, "#875a35");
    px(ctx, 8, 56, 40, 1, "#bd8953");
    return canvas;
  }

  function makeBulletinBoard() {
    const { canvas, ctx } = createSurface(48, 36);
    px(ctx, 0, 0, 48, 36, "#361e13");
    px(ctx, 2, 2, 44, 32, "#7d4b2b");
    px(ctx, 4, 4, 40, 28, "#59351f");
    px(ctx, 7, 7, 11, 14, P.cream);
    px(ctx, 8, 10, 8, 1, "#7d4d2c");
    px(ctx, 8, 13, 9, 1, "#7d4d2c");
    px(ctx, 8, 16, 6, 1, "#7d4d2c");
    px(ctx, 12, 6, 2, 2, P.crimsonLight);
    px(ctx, 21, 9, 10, 17, "#f0d4a5");
    px(ctx, 22, 12, 7, 1, "#6b3e24");
    px(ctx, 22, 15, 8, 1, "#6b3e24");
    px(ctx, 22, 18, 6, 1, "#6b3e24");
    px(ctx, 25, 8, 2, 2, P.gold);
    px(ctx, 34, 7, 8, 12, "#fae9cb");
    px(ctx, 35, 11, 6, 1, "#a82d35");
    px(ctx, 35, 14, 5, 1, "#6b3e24");
    px(ctx, 37, 6, 2, 2, P.amber);
    px(ctx, 1, 1, 3, 3, P.gold);
    px(ctx, 44, 1, 3, 3, P.gold);
    px(ctx, 1, 32, 3, 3, P.gold);
    px(ctx, 44, 32, 3, 3, P.gold);
    return canvas;
  }

  function makeSunsetPainting() {
    const { canvas, ctx } = createSurface(48, 30);
    px(ctx, 0, 0, 48, 30, "#422414");
    px(ctx, 1, 1, 46, 28, P.gold);
    px(ctx, 3, 3, 42, 24, "#6e2920");
    px(ctx, 3, 3, 42, 6, "#c4452b");
    px(ctx, 3, 9, 42, 6, "#e8782c");
    px(ctx, 3, 15, 42, 5, "#f7b945");
    drawEllipsePx(ctx, 24, 17, 6, 5, "#fff3b8");
    px(ctx, 3, 20, 42, 7, "#3d1e15");
    px(ctx, 10, 17, 10, 3, "#542719");
    px(ctx, 13, 15, 4, 2, "#542719");
    px(ctx, 30, 18, 12, 2, "#542719");
    return canvas;
  }

  function makeFountainFrame(frame) {
    const { canvas, ctx } = createSurface(116, 84);
    const cx = 58;
    const cy = 46;
    drawEllipsePx(ctx, cx, cy + 8, 56, 30, "#5e3e27");
    drawEllipsePx(ctx, cx, cy + 4, 55, 29, "#a6794c");
    drawEllipsePx(ctx, cx, cy + 1, 53, 27, "#d9b482");
    drawEllipsePx(ctx, cx, cy, 46, 22, P.goldDark);
    drawEllipsePx(ctx, cx, cy + 1, 44, 20, P.waterDeep);
    drawEllipsePx(ctx, cx, cy + 2, 40, 17, P.waterMid);
    const r1 = 14 + frame * 8;
    const r2 = 24 + ((frame + 1) % 3) * 6;
    ctx.strokeStyle = P.waterLight;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, r1, r1 * 0.43, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = frame === 1 ? "#ffeab3" : P.waterLight;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, r2, r2 * 0.43, 0, 0, Math.PI * 2);
    ctx.stroke();
    px(ctx, cx - 26 + frame * 2, cy - 3, 5, 1, "#fff1c7");
    px(ctx, cx + 18 - frame * 2, cy + 7, 6, 1, "#c4e8e3");
    drawEllipsePx(ctx, cx, cy - 1, 14, 7, "#8f653b");
    px(ctx, cx - 7, cy - 22, 14, 21, "#c99f6d");
    px(ctx, cx - 5, cy - 22, 4, 20, "#edd0a1");
    drawEllipsePx(ctx, cx, cy - 22, 18, 8, P.goldDark);
    drawEllipsePx(ctx, cx, cy - 23, 16, 6, P.gold);
    drawEllipsePx(ctx, cx, cy - 23, 12, 4, P.waterLight);
    px(ctx, cx - 2, cy - 34 + (frame === 1 ? -1 : 0), 4, 12, "#d8f5f2");
    px(ctx, cx - 1, cy - 36 + (frame === 1 ? -1 : 0), 2, 10, "#fff8e6");
    px(ctx, cx - 10 - frame, cy - 18, 2, 16, "#b2e3e0");
    px(ctx, cx + 8 + frame, cy - 18, 2, 16, "#b2e3e0");
    px(ctx, cx - 3, cy - 28, 6, 3, P.goldBright);
    px(ctx, cx - 1, cy - 30, 2, 2, P.gold);
    drawEllipsePx(ctx, cx, cy - 2, 44, 1, P.goldBright);
    return applyOutline(canvas, P.outline);
  }

  function makeBookshelf() {
    const { canvas, ctx } = createSurface(54, 52);
    px(ctx, 1, 1, 52, 50, "#3b2013");
    px(ctx, 3, 3, 48, 46, "#663920");
    px(ctx, 3, 3, 48, 3, "#9c6035");
    px(ctx, 4, 5, 46, 1, P.gold);
    const palettes = ["#b53335", "#e08726", "#f0c14b", "#8a4626", "#d9c29c", "#3e694d"];
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = 8 + shelf * 13;
      px(ctx, 5, sy, 44, 10, "#29140d");
      let x = 7;
      let idx = shelf * 5;
      while (x < 45) {
        const bw = idx % 3 === 0 ? 4 : 3;
        const bh = 7 + (idx % 3);
        const col = palettes[idx % palettes.length];
        px(ctx, x, sy + (10 - bh), bw, bh, col);
        px(ctx, x, sy + (10 - bh) + 1, bw, 1, "#ffeab5");
        x += bw + 1;
        idx++;
      }
      px(ctx, 4, sy + 10, 46, 3, "#784426");
      px(ctx, 4, sy + 10, 46, 1, "#ab6d3d");
    }
    return applyOutline(canvas, P.outline);
  }

  function makeSofa() {
    const { canvas, ctx } = createSurface(68, 38);
    px(ctx, 5, 32, 5, 4, "#301910");
    px(ctx, 58, 32, 5, 4, "#301910");
    px(ctx, 4, 3, 60, 16, "#751f24");
    px(ctx, 6, 5, 56, 12, "#a82d35");
    px(ctx, 8, 6, 52, 3, "#d44b48");
    for (let bx = 14; bx <= 54; bx += 13) {
      px(ctx, bx, 10, 2, 2, P.goldDark);
      px(ctx, bx, 10, 1, 1, P.goldBright);
    }
    px(ctx, 6, 18, 56, 13, "#751f24");
    px(ctx, 8, 19, 25, 10, "#f0d2a2");
    px(ctx, 35, 19, 25, 10, "#f0d2a2");
    px(ctx, 9, 19, 23, 2, "#fff3d6");
    px(ctx, 36, 19, 23, 2, "#fff3d6");
    px(ctx, 1, 10, 7, 22, "#4a2919");
    px(ctx, 2, 11, 5, 19, "#7d492b");
    px(ctx, 2, 11, 5, 2, "#b5743f");
    px(ctx, 60, 10, 7, 22, "#4a2919");
    px(ctx, 61, 11, 5, 19, "#7d492b");
    px(ctx, 61, 11, 5, 2, "#b5743f");
    px(ctx, 6, 30, 56, 3, "#542f1c");
    px(ctx, 8, 30, 52, 1, P.gold);
    return applyOutline(canvas, P.outline);
  }

  function makeTeaTable(withCherries) {
    const { canvas, ctx } = createSurface(32, 28);
    px(ctx, 6, 20, 3, 6, "#3b2013");
    px(ctx, 23, 20, 3, 6, "#3b2013");
    drawEllipsePx(ctx, 16, 13, 14, 10, "#59301b");
    drawEllipsePx(ctx, 16, 11, 14, 9, "#8f542d");
    drawEllipsePx(ctx, 16, 10, 12, 7, "#b5743f");
    drawEllipsePx(ctx, 16, 10, 7, 4, P.cream);
    px(ctx, 10, 5, 5, 5, P.gold);
    px(ctx, 11, 4, 3, 1, P.goldBright);
    px(ctx, 19, 8, 3, 3, P.creamBright);
    px(ctx, 20, 8, 1, 1, "#d97a20");
    if (withCherries) {
      px(ctx, 14, 12, 6, 3, P.creamDark);
      px(ctx, 15, 11, 2, 2, "#e83535");
      px(ctx, 17, 11, 2, 2, "#c92028");
      px(ctx, 16, 10, 1, 1, "#ff877a");
    } else {
      px(ctx, 14, 12, 3, 3, P.creamBright);
      px(ctx, 15, 12, 1, 1, "#d97a20");
    }
    return applyOutline(canvas, P.outline);
  }

  function makeBench() {
    const { canvas, ctx } = createSurface(56, 28);
    px(ctx, 5, 19, 4, 7, "#361d12");
    px(ctx, 47, 19, 4, 7, "#361d12");
    px(ctx, 2, 8, 52, 12, "#7a4728");
    px(ctx, 3, 9, 50, 2, "#ab6d3d");
    px(ctx, 5, 10, 46, 8, "#a82d35");
    px(ctx, 6, 11, 44, 2, "#d44b48");
    px(ctx, 3, 19, 50, 3, "#522e1b");
    px(ctx, 5, 19, 46, 1, P.gold);
    return applyOutline(canvas, P.outline);
  }

  function makeOttoman() {
    const { canvas, ctx } = createSurface(18, 18);
    drawEllipsePx(ctx, 9, 11, 7, 5, "#6e1d22");
    drawEllipsePx(ctx, 9, 8, 7, 5, "#b53335");
    drawEllipsePx(ctx, 9, 7, 5, 3, "#e06448");
    px(ctx, 8, 7, 2, 1, P.goldBright);
    return applyOutline(canvas, P.outline);
  }

  function makeLectern() {
    const { canvas, ctx } = createSurface(24, 32);
    px(ctx, 5, 25, 14, 4, "#3b2013");
    px(ctx, 9, 12, 6, 14, "#663a21");
    px(ctx, 10, 12, 2, 13, "#9c6035");
    px(ctx, 3, 6, 18, 9, "#4d2a19");
    px(ctx, 4, 7, 16, 7, "#824d2a");
    px(ctx, 5, 6, 6, 6, P.cream);
    px(ctx, 13, 6, 6, 6, "#f0d7ac");
    px(ctx, 11, 6, 2, 7, "#5e331c");
    px(ctx, 6, 8, 4, 1, "#825537");
    px(ctx, 14, 8, 4, 1, "#825537");
    px(ctx, 17, 12, 3, 2, P.gold);
    px(ctx, 18, 11, 1, 1, P.goldBright);
    return applyOutline(canvas, P.outline);
  }

  function makeFloorLantern(frame) {
    const { canvas, ctx } = createSurface(18, 34);
    px(ctx, 4, 28, 10, 4, "#402617");
    px(ctx, 5, 27, 8, 2, P.goldDark);
    px(ctx, 8, 13, 2, 15, P.goldDark);
    px(ctx, 8, 13, 1, 14, P.gold);
    px(ctx, 5, 5, 8, 9, "#2e1a12");
    px(ctx, 6, 6, 6, 7, frame === 0 ? "#f29d35" : "#ffbd4a");
    px(ctx, 7, 7, 4, 5, "#fff0ad");
    px(ctx, 8, 8, 2, 2, "#ffffff");
    px(ctx, 4, 3, 10, 3, "#3b2114");
    px(ctx, 6, 1, 6, 2, P.gold);
    px(ctx, 8, 0, 2, 1, P.goldBright);
    return applyOutline(canvas, P.outline);
  }

  function makeSconce(frame) {
    const { canvas, ctx } = createSurface(12, 18);
    px(ctx, 4, 10, 4, 6, "#54301b");
    px(ctx, 3, 8, 6, 3, P.goldDark);
    px(ctx, 4, 2, 4, 6, frame === 0 ? "#eb8026" : "#ffa834");
    px(ctx, 5, 3, 2, 4, "#ffef9e");
    return canvas;
  }

  function makePlant(variant) {
    const { canvas, ctx } = createSurface(24, 32);
    px(ctx, 6, 22, 12, 8, "#9e4928");
    px(ctx, 7, 23, 3, 6, "#c9673c");
    px(ctx, 5, 20, 14, 3, "#bd5c33");
    px(ctx, 6, 20, 12, 1, "#e3814f");
    px(ctx, 7, 21, 10, 1, "#4a2717");
    if (variant % 2 === 0) {
      drawEllipsePx(ctx, 12, 14, 7, 6, P.leafDark);
      drawEllipsePx(ctx, 8, 13, 4, 4, P.leafMid);
      drawEllipsePx(ctx, 16, 13, 4, 4, P.leafMid);
      drawEllipsePx(ctx, 12, 10, 5, 5, P.leafLight);
      px(ctx, 10, 8, 3, 2, P.leafWarm);
      px(ctx, 7, 12, 2, 2, P.leafWarm);
    } else {
      px(ctx, 11, 14, 2, 7, "#593e24");
      drawEllipsePx(ctx, 12, 10, 8, 5, P.leafDark);
      drawEllipsePx(ctx, 9, 9, 4, 3, P.leafMid);
      drawEllipsePx(ctx, 15, 9, 4, 3, P.leafLight);
      drawEllipsePx(ctx, 12, 7, 5, 3, P.leafLight);
      px(ctx, 11, 6, 3, 2, P.leafWarm);
    }
    return applyOutline(canvas, P.outline);
  }

  function makeObjectIcon(kind) {
    const { canvas, ctx } = createSurface(32, 32);
    px(ctx, 0, 0, 32, 32, "#2f1b13");
    px(ctx, 2, 2, 28, 28, "#4c2a1b");
    if (kind === "fountain") {
      drawEllipsePx(ctx, 16, 20, 11, 6, "#c99f6d");
      drawEllipsePx(ctx, 16, 19, 9, 4, P.waterMid);
      px(ctx, 14, 10, 4, 9, "#edd0a1");
      px(ctx, 15, 6, 2, 5, "#fff4d1");
      px(ctx, 11, 12, 2, 6, P.waterLight);
      px(ctx, 19, 12, 2, 6, P.waterLight);
    } else if (kind === "board") {
      px(ctx, 5, 6, 22, 20, "#7d4b2b");
      px(ctx, 7, 8, 18, 16, "#54301b");
      px(ctx, 9, 10, 6, 8, P.cream);
      px(ctx, 17, 11, 6, 9, "#f0d4a5");
      px(ctx, 11, 9, 2, 2, P.crimsonLight);
      px(ctx, 19, 10, 2, 2, P.gold);
    } else {
      const doorColor =
        kind === "door_story"
          ? "#a82d35"
          : kind === "door_roguelike"
          ? "#d97a20"
          : kind === "door_pvp"
          ? "#8c2c24"
          : "#7a4a2a";
      px(ctx, 8, 5, 16, 22, "#2b160f");
      px(ctx, 9, 6, 14, 20, P.gold);
      px(ctx, 10, 7, 12, 18, doorColor);
      px(ctx, 15, 7, 2, 18, "#2b160f");
      px(ctx, 13, 15, 2, 2, P.goldBright);
      px(ctx, 17, 15, 2, 2, P.goldBright);
    }
    ctx.strokeStyle = "#8a5628";
    ctx.lineWidth = 1;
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
        story: makeDoorSprite({
          wood: "#6e1f24",
          panel: "#9c2d33",
          highlight: "#cf574f",
          badgeBg: "#6e1f24",
          icon: "star",
        }),
        roguelike: makeDoorSprite({
          wood: "#703c17",
          panel: "#a85d22",
          highlight: "#d98c36",
          badgeBg: "#804016",
          icon: "portal",
        }),
        pvp: makeDoorSprite({
          wood: "#591e1a",
          panel: "#8f3229",
          highlight: "#c45743",
          badgeBg: "#5c1b18",
          icon: "swords",
        }),
        personal: makeDoorSprite({
          wood: "#4f3220",
          panel: "#7a4e32",
          highlight: "#ad7449",
          badgeBg: "#4a2e1d",
          icon: "key",
        }),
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
      icons: {
        fountain: makeObjectIcon("fountain"),
        board: makeObjectIcon("board"),
        door_story: makeObjectIcon("door_story"),
        door_roguelike: makeObjectIcon("door_roguelike"),
        door_pvp: makeObjectIcon("door_pvp"),
        door_personal: makeObjectIcon("door_personal"),
      },
    };
  }

  window.BW.EnvSprites = {
    build: buildAllEnvironment,
  };
})();
