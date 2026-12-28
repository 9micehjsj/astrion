(function () {
  "use strict";

  window.BW = window.BW || {};
  const { createSurface, px, applyOutline, mirrorCanvas } = window.BW.Pix;
  const OUTLINE = window.BW.Config.PALETTE.outline;

  // Генератор пиксельных спрайтов 24x32 с авто-обводкой
  // Направления: down, up, right (left зеркалится автоматически)
  // Кадры: 0 — стойка, 1 — левый шаг, 2 — правый шаг
  const SPECS = {
    jotaro: {
      skin: "#f3cb9e", skinShade: "#d49a6e", hair: "#241d29", hairLight: "#3b3045",
      outfitMain: "#252130", outfitMid: "#393148", outfitLight: "#514766",
      accent: "#b83640", accentDark: "#7a1f28", gold: "#f2c144", goldBright: "#ffe68e",
      goldDark: "#a87018", boots: "#3c2319", bootsLight: "#613a29", eye: "#221821",
      eyeWhite: "#fff4de", hatType: "jotaro", coatLong: true, hasChain: true, broad: true,
    },
    joseph: {
      skin: "#edc296", skinShade: "#cc9463", hair: "#8c6947", hairLight: "#b89670",
      outfitMain: "#d8b482", outfitMid: "#e8cb9c", outfitLight: "#f7e5c2",
      accent: "#9e3b2e", accentDark: "#6e251d", gold: "#e5a935", goldBright: "#ffdf85",
      goldDark: "#9c6614", boots: "#54331f", bootsLight: "#784c30", eye: "#261a14",
      eyeWhite: "#fff5e3", hatType: "fedora", beard: true, scarf: "#f2e2c2", broad: true,
    },
    avdol: {
      skin: "#8f593b", skinShade: "#693e28", hair: "#2b1c17", hairLight: "#452d25",
      outfitMain: "#a32e2c", outfitMid: "#c73d34", outfitLight: "#e36846",
      accent: "#f09c35", accentDark: "#a85c16", gold: "#f5c749", goldBright: "#ffe999",
      goldDark: "#a66d14", boots: "#542a1b", bootsLight: "#7d4129", eye: "#1c1210",
      eyeWhite: "#fff4e0", hatType: "turban", coatLong: true, earrings: true,
      flameHand: true, broad: true,
    },
    kakyoin: {
      skin: "#f7d4ae", skinShade: "#d9a477", hair: "#d1433d", hairLight: "#ef6d5b",
      outfitMain: "#36634c", outfitMid: "#4a8261", outfitLight: "#6ca67c",
      accent: "#e3b342", accentDark: "#966b18", gold: "#f5c654", goldBright: "#ffe699",
      goldDark: "#9e6914", boots: "#4a2e20", bootsLight: "#704832", eye: "#261c21",
      eyeWhite: "#fff5e3", hatType: "kakyoin", coatLong: true, cherryEarrings: true,
      broad: false,
    },
    speedwagon: {
      skin: "#f0c59c", skinShade: "#cc9669", hair: "#d49a3f", hairLight: "#f0c46c",
      outfitMain: "#5e3c28", outfitMid: "#7d5235", outfitLight: "#a16e46",
      accent: "#d97d27", accentDark: "#8f4614", gold: "#f5c851", goldBright: "#ffeaa3",
      goldDark: "#a16d16", boots: "#331e16", bootsLight: "#543426", eye: "#211612",
      eyeWhite: "#fff5e3", hatType: "tophat", scar: true, cravat: "#e6b873", broad: false,
    },
  };

  function drawHeadwear(ctx, s, dir, cx, topY) {
    if (s.hatType === "jotaro") {
      if (dir === "down") {
        px(ctx, cx - 5, topY - 2, 10, 5, s.outfitMain);
        px(ctx, cx - 4, topY - 2, 7, 1, s.outfitLight);
        px(ctx, cx - 6, topY + 1, 12, 4, s.outfitMain);
        px(ctx, cx - 5, topY + 2, 4, 2, s.outfitMid);
        px(ctx, cx - 6, topY + 4, 12, 1, s.goldDark);
        px(ctx, cx - 1, topY + 1, 3, 2, s.gold);
        px(ctx, cx, topY + 1, 1, 1, s.goldBright);
        px(ctx, cx + 3, topY + 2, 2, 2, s.gold);
        px(ctx, cx + 3, topY + 2, 1, 1, s.goldBright);
        px(ctx, cx - 6, topY + 5, 12, 2, "#19131d");
        px(ctx, cx - 5, topY + 5, 10, 1, s.outfitMid);
      } else if (dir === "up") {
        px(ctx, cx - 5, topY - 2, 10, 7, s.outfitMain);
        px(ctx, cx - 4, topY - 2, 6, 2, s.outfitLight);
        px(ctx, cx - 6, topY + 1, 12, 4, s.outfitMain);
        px(ctx, cx - 4, topY + 5, 3, 2, s.hair);
        px(ctx, cx + 1, topY + 5, 3, 2, s.hairLight);
        px(ctx, cx - 2, topY + 4, 4, 2, s.hair);
      } else {
        px(ctx, cx - 5, topY - 2, 9, 6, s.outfitMain);
        px(ctx, cx - 4, topY - 2, 5, 2, s.outfitLight);
        px(ctx, cx - 5, topY + 3, 10, 2, s.outfitMid);
        px(ctx, cx + 2, topY + 4, 6, 2, "#19131d");
        px(ctx, cx + 1, topY + 1, 2, 2, s.gold);
        px(ctx, cx + 1, topY + 1, 1, 1, s.goldBright);
        px(ctx, cx - 5, topY + 4, 3, 3, s.hair);
      }
    } else if (s.hatType === "fedora") {
      if (dir === "down" || dir === "up") {
        px(ctx, cx - 4, topY - 2, 8, 5, "#6b482c");
        px(ctx, cx - 3, topY - 2, 5, 2, "#8f633e");
        px(ctx, cx - 4, topY + 2, 8, 1, s.accent);
        px(ctx, cx - 7, topY + 3, 14, 2, "#593b24");
        px(ctx, cx - 6, topY + 3, 12, 1, "#7a5434");
      } else {
        px(ctx, cx - 4, topY - 2, 8, 5, "#6b482c");
        px(ctx, cx - 3, topY - 2, 5, 2, "#8f633e");
        px(ctx, cx - 4, topY + 2, 8, 1, s.accent);
        px(ctx, cx - 6, topY + 3, 14, 2, "#593b24");
        px(ctx, cx - 5, topY + 3, 12, 1, "#7a5434");
      }
    } else if (s.hatType === "turban") {
      px(ctx, cx - 6, topY - 1, 12, 6, s.gold);
      px(ctx, cx - 5, topY - 2, 10, 2, s.goldBright);
      px(ctx, cx - 6, topY + 2, 12, 2, s.accent);
      px(ctx, cx - 5, topY + 4, 10, 1, s.accentDark);
      if (dir === "down") {
        px(ctx, cx - 1, topY + 1, 2, 2, s.outfitMid);
        px(ctx, cx, topY + 1, 1, 1, "#fff1c2");
      } else if (dir === "right") {
        px(ctx, cx + 2, topY + 1, 2, 2, s.outfitMid);
      }
    } else if (s.hatType === "kakyoin") {
      px(ctx, cx - 5, topY, 10, 5, s.hair);
      px(ctx, cx - 4, topY - 1, 8, 2, s.hairLight);
      if (dir === "down") {
        px(ctx, cx - 5, topY + 4, 2, 5, s.hair);
        px(ctx, cx + 3, topY + 4, 2, 5, s.hair);
        px(ctx, cx - 3, topY + 4, 2, 3, s.hairLight);
        px(ctx, cx - 2, topY + 7, 1, 2, s.hair);
      } else if (dir === "up") {
        px(ctx, cx - 5, topY + 4, 10, 5, s.hair);
        px(ctx, cx - 4, topY + 5, 6, 2, s.hairLight);
      } else {
        px(ctx, cx - 5, topY + 3, 5, 6, s.hair);
        px(ctx, cx + 3, topY + 3, 3, 4, s.hairLight);
        px(ctx, cx + 4, topY + 6, 2, 2, s.hair);
      }
    } else if (s.hatType === "tophat") {
      px(ctx, cx - 4, topY - 5, 8, 8, "#302019");
      px(ctx, cx - 3, topY - 5, 2, 7, "#4d352a");
      px(ctx, cx - 4, topY + 1, 8, 2, s.accent);
      px(ctx, cx - 2, topY + 1, 2, 1, s.goldBright);
      px(ctx, cx - 7, topY + 3, 14, 2, "#291a14");
      px(ctx, cx - 6, topY + 3, 12, 1, "#4a3226");
    }
  }

  function renderCharacterFrame(specKey, dir, stepFrame) {
    const s = SPECS[specKey];
    const { canvas, ctx } = createSurface(24, 32);
    const cx = 12;

    const bob = stepFrame === 0 ? 0 : -1;
    const leftLegDy = stepFrame === 1 ? -1 : stepFrame === 2 ? 1 : 0;
    const rightLegDy = stepFrame === 2 ? -1 : stepFrame === 1 ? 1 : 0;
    const bodyW = s.broad ? 10 : 8;
    const halfBody = bodyW / 2;

    const headTop = 6 + bob;
    const torsoTop = 16 + bob;

    if (dir === "down" || dir === "up") {
      px(ctx, cx - 4, 24 + leftLegDy, 3, 4, s.outfitMain);
      px(ctx, cx - 4, 27 + leftLegDy, 3, 3, s.boots);
      px(ctx, cx - 4, 27 + leftLegDy, 2, 1, s.bootsLight);
      px(ctx, cx + 1, 24 + rightLegDy, 3, 4, s.outfitMain);
      px(ctx, cx + 1, 27 + rightLegDy, 3, 3, s.boots);
      px(ctx, cx + 1, 27 + rightLegDy, 2, 1, s.bootsLight);
    } else {
      const swing = stepFrame === 1 ? 2 : stepFrame === 2 ? -2 : 0;
      px(ctx, cx - 2 - swing, 24, 3, 4, s.outfitMain);
      px(ctx, cx - 2 - swing, 27, 4, 3, s.boots);
      px(ctx, cx - 1 + swing, 24, 3, 4, s.outfitMid);
      px(ctx, cx - 1 + swing, 27, 4, 3, s.bootsLight);
    }

    if (dir === "right") {
      const armSwing = stepFrame === 1 ? -1 : stepFrame === 2 ? 1 : 0;
      px(ctx, cx + 2, torsoTop + 2 + armSwing, 3, 6, s.outfitMid);
      px(ctx, cx + 2, torsoTop + 7 + armSwing, 3, 2, s.skin);
    }

    const torsoH = s.coatLong ? 10 : 8;
    px(ctx, cx - halfBody, torsoTop, bodyW, torsoH, s.outfitMain);
    px(ctx, cx - halfBody, torsoTop, 2, torsoH - 1, s.outfitMid);
    px(ctx, cx - halfBody, torsoTop, 3, 2, s.outfitLight);
    px(ctx, cx + halfBody - 2, torsoTop, 2, 2, s.outfitLight);

    if (dir === "down") {
      px(ctx, cx - 2, torsoTop, 4, 7, s.accentDark);
      px(ctx, cx - 1, torsoTop, 2, 6, s.accent);
      if (s.scarf) {
        px(ctx, cx - 4, torsoTop, 8, 2, s.scarf);
        px(ctx, cx + 1, torsoTop + 2, 2, 4, s.scarf);
      }
      if (s.cravat) {
        px(ctx, cx - 1, torsoTop, 2, 5, s.cravat);
        px(ctx, cx, torsoTop + 2, 1, 1, s.goldBright);
      }
      px(ctx, cx - 3, torsoTop - 1, 2, 2, s.outfitMid);
      px(ctx, cx + 1, torsoTop - 1, 2, 2, s.outfitMid);
      px(ctx, cx - halfBody + 1, torsoTop + 6, bodyW - 2, 2, s.boots);
      px(ctx, cx - 1, torsoTop + 6, 2, 2, s.gold);
      px(ctx, cx, torsoTop + 6, 1, 1, s.goldBright);
      if (s.hasChain) {
        px(ctx, cx - 3, torsoTop + 1, 2, 1, s.gold);
        px(ctx, cx - 2, torsoTop + 2, 2, 1, s.goldBright);
        px(ctx, cx - 1, torsoTop + 3, 1, 1, s.goldDark);
      }
      if (s.coatLong) {
        px(ctx, cx - halfBody, torsoTop + 8, 3, 3, s.outfitMain);
        px(ctx, cx + halfBody - 3, torsoTop + 8, 3, 3, s.outfitMain);
        px(ctx, cx - 1, torsoTop + 8, 2, 2, s.accentDark);
      }
      const lArm = stepFrame === 1 ? -1 : stepFrame === 2 ? 1 : 0;
      const rArm = -lArm;
      px(ctx, cx - halfBody - 2, torsoTop + 1 + lArm, 2, 6, s.outfitMain);
      px(ctx, cx - halfBody - 2, torsoTop + 1 + lArm, 1, 2, s.outfitLight);
      px(ctx, cx - halfBody - 2, torsoTop + 6 + lArm, 2, 2, s.skin);
      px(ctx, cx + halfBody, torsoTop + 1 + rArm, 2, 6, s.outfitMain);
      px(ctx, cx + halfBody + 1, torsoTop + 1 + rArm, 1, 2, s.outfitLight);
      px(ctx, cx + halfBody, torsoTop + 6 + rArm, 2, 2, s.skin);
      if (s.flameHand) {
        px(ctx, cx + halfBody, torsoTop + 4 + rArm, 2, 2, "#ff922e");
        px(ctx, cx + halfBody + 1, torsoTop + 3 + rArm, 1, 2, "#fff09c");
      }
    } else if (dir === "up") {
      px(ctx, cx - 3, torsoTop + 1, 6, 1, s.outfitLight);
      px(ctx, cx - 1, torsoTop + 2, 2, 5, s.outfitLight);
      if (s.scarf) px(ctx, cx - 4, torsoTop, 8, 2, s.scarf);
      if (s.coatLong) {
        px(ctx, cx - halfBody, torsoTop + 8, bodyW, 2, s.outfitMain);
        px(ctx, cx - 1, torsoTop + 7, 2, 3, s.outfitLight);
      }
      px(ctx, cx - halfBody + 1, torsoTop + 6, bodyW - 2, 1, s.boots);
      const lArm = stepFrame === 1 ? -1 : stepFrame === 2 ? 1 : 0;
      const rArm = -lArm;
      px(ctx, cx - halfBody - 2, torsoTop + 1 + lArm, 2, 6, s.outfitMid);
      px(ctx, cx - halfBody - 2, torsoTop + 6 + lArm, 2, 2, s.skinShade);
      px(ctx, cx + halfBody, torsoTop + 1 + rArm, 2, 6, s.outfitMid);
      px(ctx, cx + halfBody, torsoTop + 6 + rArm, 2, 2, s.skinShade);
    } else {
      px(ctx, cx - 3, torsoTop, 6, torsoH, s.outfitMain);
      px(ctx, cx - 3, torsoTop, 2, torsoH - 1, s.outfitLight);
      px(ctx, cx + 2, torsoTop + 1, 2, 5, s.accent);
      if (s.hasChain) px(ctx, cx + 1, torsoTop + 1, 2, 2, s.goldBright);
      if (s.scarf) px(ctx, cx - 3, torsoTop, 6, 2, s.scarf);
      px(ctx, cx - 3, torsoTop + 6, 7, 2, s.boots);
      const armSwing = stepFrame === 1 ? 1 : stepFrame === 2 ? -1 : 0;
      px(ctx, cx - 1 + armSwing, torsoTop + 2, 3, 6, s.outfitMid);
      px(ctx, cx - 1 + armSwing, torsoTop + 7, 3, 2, s.skin);
      if (s.flameHand) {
        px(ctx, cx + 2 + armSwing, torsoTop + 5, 2, 2, "#ff922e");
        px(ctx, cx + 2 + armSwing, torsoTop + 4, 1, 1, "#fff09c");
      }
    }

    if (dir === "up") {
      px(ctx, cx - 4, headTop + 3, 8, 7, s.hair);
      px(ctx, cx - 3, headTop + 4, 5, 2, s.hairLight);
      px(ctx, cx - 3, headTop + 8, 6, 2, s.skinShade);
    } else if (dir === "down") {
      px(ctx, cx - 4, headTop + 3, 8, 7, s.skin);
      px(ctx, cx - 4, headTop + 8, 8, 2, s.skinShade);
      px(ctx, cx - 5, headTop + 5, 1, 2, s.skinShade);
      px(ctx, cx + 4, headTop + 5, 1, 2, s.skinShade);
      px(ctx, cx - 3, headTop + 5, 2, 2, s.eye);
      px(ctx, cx - 3, headTop + 5, 1, 1, s.eyeWhite);
      px(ctx, cx + 1, headTop + 5, 2, 2, s.eye);
      px(ctx, cx + 1, headTop + 5, 1, 1, s.eyeWhite);
      px(ctx, cx - 3, headTop + 4, 2, 1, s.hair);
      px(ctx, cx + 1, headTop + 4, 2, 1, s.hair);
      if (s.beard) {
        px(ctx, cx - 4, headTop + 7, 8, 3, "#e3d6c1");
        px(ctx, cx - 3, headTop + 8, 6, 2, "#b59d7e");
        px(ctx, cx - 2, headTop + 7, 4, 1, "#fff6e5");
      } else {
        px(ctx, cx - 1, headTop + 8, 2, 1, s.skinShade);
      }
      if (s.earrings) {
        px(ctx, cx - 5, headTop + 7, 1, 2, s.goldBright);
        px(ctx, cx + 4, headTop + 7, 1, 2, s.goldBright);
      }
      if (s.cherryEarrings) {
        px(ctx, cx - 5, headTop + 7, 1, 1, "#e83f3f");
        px(ctx, cx + 4, headTop + 7, 1, 1, "#e83f3f");
      }
      if (s.scar) px(ctx, cx - 2, headTop + 6, 1, 2, "#c47468");
      if (specKey === "speedwagon") {
        px(ctx, cx - 5, headTop + 4, 2, 5, s.hair);
        px(ctx, cx + 3, headTop + 4, 2, 5, s.hair);
        px(ctx, cx + 3, headTop + 4, 1, 3, s.hairLight);
      }
    } else {
      px(ctx, cx - 3, headTop + 3, 7, 7, s.skin);
      px(ctx, cx - 3, headTop + 3, 3, 6, s.hair);
      px(ctx, cx - 3, headTop + 8, 7, 2, s.skinShade);
      px(ctx, cx + 2, headTop + 5, 2, 2, s.eye);
      px(ctx, cx + 2, headTop + 5, 1, 1, s.eyeWhite);
      px(ctx, cx + 1, headTop + 4, 3, 1, s.hair);
      if (s.beard) {
        px(ctx, cx - 1, headTop + 7, 5, 3, "#e3d6c1");
        px(ctx, cx, headTop + 8, 4, 2, "#b59d7e");
      }
      if (s.earrings) px(ctx, cx - 1, headTop + 7, 1, 2, s.goldBright);
      if (s.cherryEarrings) px(ctx, cx - 1, headTop + 7, 1, 1, "#e83f3f");
      if (specKey === "speedwagon") px(ctx, cx - 4, headTop + 4, 3, 5, s.hair);
    }

    drawHeadwear(ctx, s, dir, cx, headTop - 1);
    return applyOutline(canvas, OUTLINE);
  }

  function renderPortrait(specKey) {
    const s = SPECS[specKey];
    const { canvas, ctx } = createSurface(32, 32);

    px(ctx, 0, 0, 32, 32, "#2f1b13");
    px(ctx, 2, 2, 28, 28, "#47281a");
    px(ctx, 4, 4, 24, 24, "#5c3420");

    px(ctx, 4, 23, 24, 9, s.outfitMain);
    px(ctx, 4, 23, 5, 9, s.outfitMid);
    px(ctx, 23, 23, 5, 9, s.outfitMid);
    px(ctx, 11, 23, 10, 9, s.accentDark);
    px(ctx, 13, 23, 6, 9, s.accent);
    if (s.scarf) {
      px(ctx, 8, 22, 16, 4, s.scarf);
      px(ctx, 10, 22, 12, 2, "#fff5e0");
    }
    if (s.cravat) {
      px(ctx, 13, 22, 6, 8, s.cravat);
      px(ctx, 15, 25, 2, 2, s.goldBright);
    }
    if (s.hasChain) {
      px(ctx, 9, 24, 3, 2, s.gold);
      px(ctx, 11, 26, 3, 2, s.goldBright);
      px(ctx, 13, 28, 2, 2, s.goldDark);
    }

    px(ctx, 13, 19, 6, 4, s.skinShade);
    px(ctx, 9, 9, 14, 12, s.skin);
    px(ctx, 9, 18, 14, 3, s.skinShade);
    px(ctx, 7, 13, 2, 4, s.skinShade);
    px(ctx, 23, 13, 2, 4, s.skinShade);
    px(ctx, 11, 12, 4, 1, s.hair);
    px(ctx, 17, 12, 4, 1, s.hair);
    px(ctx, 11, 13, 4, 3, s.eyeWhite);
    px(ctx, 17, 13, 4, 3, s.eyeWhite);
    px(ctx, 12, 13, 2, 3, s.eye);
    px(ctx, 18, 13, 2, 3, s.eye);
    px(ctx, 12, 13, 1, 1, "#fffaf0");
    px(ctx, 18, 13, 1, 1, "#fffaf0");
    px(ctx, 15, 16, 2, 1, s.skinShade);
    if (s.beard) {
      px(ctx, 9, 17, 14, 5, "#e6dac6");
      px(ctx, 11, 19, 10, 3, "#baa487");
      px(ctx, 12, 17, 8, 2, "#fff5e3");
    } else {
      px(ctx, 13, 19, 6, 1, s.skinShade);
    }
    if (s.earrings) {
      px(ctx, 7, 17, 2, 3, s.goldBright);
      px(ctx, 23, 17, 2, 3, s.goldBright);
    }
    if (s.cherryEarrings) {
      px(ctx, 7, 17, 2, 2, "#e83f3f");
      px(ctx, 23, 17, 2, 2, "#e83f3f");
    }
    if (s.scar) px(ctx, 11, 15, 1, 4, "#b8645a");

    if (s.hatType === "jotaro") {
      px(ctx, 7, 3, 18, 7, s.outfitMain);
      px(ctx, 8, 3, 12, 2, s.outfitLight);
      px(ctx, 7, 8, 18, 2, "#17111c");
      px(ctx, 14, 4, 4, 3, s.gold);
      px(ctx, 15, 4, 2, 2, s.goldBright);
      px(ctx, 20, 5, 3, 3, s.gold);
      px(ctx, 21, 5, 1, 1, s.goldBright);
      px(ctx, 7, 10, 2, 4, s.hair);
      px(ctx, 23, 10, 2, 4, s.hair);
    } else if (s.hatType === "fedora") {
      px(ctx, 9, 2, 14, 6, "#6b482c");
      px(ctx, 10, 2, 9, 2, "#946842");
      px(ctx, 9, 6, 14, 2, s.accent);
      px(ctx, 4, 8, 24, 3, "#543722");
      px(ctx, 5, 8, 22, 1, "#7d5636");
      px(ctx, 7, 11, 2, 3, "#d8cab5");
      px(ctx, 23, 11, 2, 3, "#d8cab5");
    } else if (s.hatType === "turban") {
      px(ctx, 7, 2, 18, 8, s.gold);
      px(ctx, 9, 2, 14, 2, s.goldBright);
      px(ctx, 7, 6, 18, 3, s.accent);
      px(ctx, 8, 9, 16, 1, s.accentDark);
      px(ctx, 14, 4, 4, 4, s.outfitMid);
      px(ctx, 15, 5, 2, 2, "#fff0b3");
    } else if (s.hatType === "kakyoin") {
      px(ctx, 7, 4, 18, 6, s.hair);
      px(ctx, 9, 3, 13, 3, s.hairLight);
      px(ctx, 7, 9, 3, 9, s.hair);
      px(ctx, 22, 9, 3, 9, s.hair);
      px(ctx, 10, 9, 3, 5, s.hairLight);
      px(ctx, 11, 14, 2, 3, s.hair);
    } else if (s.hatType === "tophat") {
      px(ctx, 9, 0, 14, 8, "#2b1c16");
      px(ctx, 10, 0, 3, 8, "#4d362b");
      px(ctx, 9, 6, 14, 2, s.accent);
      px(ctx, 13, 6, 3, 1, s.goldBright);
      px(ctx, 4, 8, 24, 3, "#211510");
      px(ctx, 5, 8, 22, 1, "#452f24");
      px(ctx, 6, 11, 3, 9, s.hair);
      px(ctx, 23, 11, 3, 9, s.hair);
      px(ctx, 7, 11, 1, 6, s.hairLight);
    }

    ctx.strokeStyle = "#8a5628";
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, 31, 31);
    return canvas;
  }

  function buildAllCharacters() {
    const cache = {};
    for (const key of Object.keys(SPECS)) {
      const rightFrames = [0, 1, 2].map((f) => renderCharacterFrame(key, "right", f));
      cache[key] = {
        down: [0, 1, 2].map((f) => renderCharacterFrame(key, "down", f)),
        up: [0, 1, 2].map((f) => renderCharacterFrame(key, "up", f)),
        right: rightFrames,
        left: rightFrames.map((c) => mirrorCanvas(c)),
        portrait: renderPortrait(key),
      };
    }
    return cache;
  }

  window.BW.CharacterSprites = {
    build: buildAllCharacters,
  };
})();