(function () {
  "use strict";

  window.BW = window.BW || {};
  const { createSurface, px, drawEllipsePx, applyOutline, mirrorCanvas } = window.BW.Pix;
  const OUTLINE = "#0d0712";

  // Все персонажи игры (мир + бой + портреты + Стенды)
  const SPECS = {
    jotaro: {
      skin: "#f3cb9e", skinShade: "#d49a6e", hair: "#20192b", hairLight: "#3b3152",
      outfitMain: "#241d42", outfitMid: "#392e6b", outfitLight: "#584a96",
      accent: "#d64587", accentDark: "#8f2454", gold: "#f5c74c", goldBright: "#fff09c",
      goldDark: "#a67016", boots: "#36201a", bootsLight: "#593429", eye: "#3e78d9",
      eyeWhite: "#fff8eb", pants: "#2b244d", pantsLight: "#463b7a",
      hatType: "jotaro", coatLong: true, hasChain: true, broad: true, defaultStand: "star_platinum",
      bgA: "#1c1338", bgB: "#4e338a", aura: "#8866ff",
    },
    joseph: {
      skin: "#edc296", skinShade: "#cc9463", hair: "#9e7c58", hairLight: "#c7a47b",
      outfitMain: "#d8b482", outfitMid: "#e8cb9c", outfitLight: "#f7e5c2",
      accent: "#9e3b2e", accentDark: "#6e251d", gold: "#e5a935", goldBright: "#ffdf85",
      goldDark: "#9c6614", boots: "#54331f", bootsLight: "#784c30", eye: "#347858",
      eyeWhite: "#fff5e3", pants: "#6e5135", pantsLight: "#8f6b47",
      hatType: "fedora", beard: true, scarf: "#f2e2c2", broad: true, defaultStand: "hermit_purple",
      bgA: "#2b1630", bgB: "#7a3875", aura: "#d466ff",
    },
    avdol: {
      skin: "#9c6240", skinShade: "#6e4028", hair: "#2b1c17", hairLight: "#452d25",
      outfitMain: "#a32927", outfitMid: "#c73930", outfitLight: "#e86443",
      accent: "#f5a631", accentDark: "#a85c16", gold: "#f7cd4d", goldBright: "#fff0a3",
      goldDark: "#a66d14", boots: "#542a1b", bootsLight: "#7d4129", eye: "#331a12",
      eyeWhite: "#fff4e0", pants: "#61201d", pantsLight: "#8a322d",
      hatType: "turban", coatLong: true, earrings: true, flameHand: true, broad: true,
      defaultStand: "magicians_red",
      bgA: "#33110c", bgB: "#a63814", aura: "#ff7e29",
    },
    kakyoin: {
      skin: "#f7d4ae", skinShade: "#d9a477", hair: "#d63e38", hairLight: "#f27261",
      outfitMain: "#2b5e42", outfitMid: "#3c805a", outfitLight: "#5eab7d",
      accent: "#e3b342", accentDark: "#966b18", gold: "#f5c654", goldBright: "#ffe699",
      goldDark: "#9e6914", boots: "#4a2e20", bootsLight: "#704832", eye: "#6b3d85",
      eyeWhite: "#fff5e3", pants: "#284f39", pantsLight: "#3b7353",
      hatType: "kakyoin", coatLong: true, cherryEarrings: true, broad: false,
      defaultStand: "hierophant_green",
      bgA: "#0e2920", bgB: "#257853", aura: "#42f595",
    },
    polnareff: {
      skin: "#f5cfa8", skinShade: "#d19b72", hair: "#d8dfed", hairLight: "#ffffff",
      outfitMain: "#4d2c4f", outfitMid: "#704073", outfitLight: "#9c5fa1",
      accent: "#f2e5bd", accentDark: "#c9b583", gold: "#f5c74c", goldBright: "#ffe89e",
      goldDark: "#9c6d14", boots: "#4a434a", bootsLight: "#706670", eye: "#2f6bb8",
      eyeWhite: "#fff8eb", pants: "#e6dbb8", pantsLight: "#faf2d7",
      hatType: "polnareff", earrings: true, sleeveless: true, broad: true,
      defaultStand: "silver_chariot",
      bgA: "#1c2238", bgB: "#4b6096", aura: "#c8dcff",
    },
    iggy: {
      skin: "#2c2428", skinShade: "#1c1518", hair: "#f5efe6", hairLight: "#ffffff",
      outfitMain: "#2c2428", outfitMid: "#473c42", outfitLight: "#f5efe6",
      accent: "#e6b868", accentDark: "#9c7032", gold: "#f5c74c", goldBright: "#ffe89e",
      goldDark: "#9c6d14", boots: "#e8dfd2", bootsLight: "#ffffff", eye: "#211512",
      eyeWhite: "#fff9f0", pants: "#f2ece4", pantsLight: "#ffffff",
      hatType: "iggy", isDog: true, broad: false, defaultStand: "the_fool",
      bgA: "#362514", bgB: "#8f632b", aura: "#ffd47a",
    },
    dio: {
      skin: "#f2c89b", skinShade: "#c99262", hair: "#f0c948", hairLight: "#fff099",
      outfitMain: "#262129", outfitMid: "#3c3542", outfitLight: "#574e61",
      accent: "#4aa64e", accentDark: "#2d6b31", gold: "#f5be2a", goldBright: "#ffec7d",
      goldDark: "#9e6f0c", boots: "#e6ad20", bootsLight: "#ffd65c", eye: "#e63535",
      eyeWhite: "#ffe9c2", pants: "#e6a81c", pantsLight: "#ffce42",
      hatType: "dio", sleeveless: true, heartPads: true, broad: true,
      defaultStand: "the_world",
      bgA: "#1d0c24", bgB: "#7a5314", aura: "#ffd438",
    },
    speedwagon: {
      skin: "#f0c59c", skinShade: "#cc9669", hair: "#d49a3f", hairLight: "#f0c46c",
      outfitMain: "#5e3c28", outfitMid: "#7d5235", outfitLight: "#a16e46",
      accent: "#d97d27", accentDark: "#8f4614", gold: "#f5c851", goldBright: "#ffeaa3",
      goldDark: "#a16d16", boots: "#331e16", bootsLight: "#543426", eye: "#211612",
      eyeWhite: "#fff5e3", pants: "#4d3020", pantsLight: "#6b442d",
      hatType: "tophat", scar: true, cravat: "#e6b873", broad: false,
      defaultStand: "hermit_purple",
      bgA: "#2b1912", bgB: "#6e4026", aura: "#f0b654",
    },
    holly: {
      skin: "#fae0c5", skinShade: "#dfb18d", hair: "#f2cf78", hairLight: "#fff0b3",
      outfitMain: "#e07b92", outfitMid: "#f09cae", outfitLight: "#ffc4d0",
      accent: "#fff5e8", accentDark: "#d4bcae", gold: "#f5c851", goldBright: "#ffeaa3",
      goldDark: "#a16d16", boots: "#8c5448", bootsLight: "#b57465", eye: "#4ca67a",
      eyeWhite: "#ffffff", pants: "#d4a88c", pantsLight: "#ebc6ae",
      hatType: "holly", broad: false, defaultStand: "star_platinum",
      bgA: "#3b1c29", bgB: "#8f4263", aura: "#ffb8d1",
    },
    tower_boss: {
      skin: "#3b2c36", skinShade: "#21171f", hair: "#5c2b26", hairLight: "#8c3d30",
      outfitMain: "#2b2129", outfitMid: "#473742", outfitLight: "#705360",
      accent: "#ff5a36", accentDark: "#a62417", gold: "#ffae36", goldBright: "#ffe680",
      goldDark: "#944c10", boots: "#1c1317", bootsLight: "#3b2730", eye: "#ff3324",
      eyeWhite: "#ffe6a6", pants: "#241920", pantsLight: "#3b2934",
      hatType: "beetle", isBeetle: true, broad: false, defaultStand: "tower_of_gray",
      bgA: "#1c0e1c", bgB: "#6e1c26", aura: "#ff5a36",
    },
  };

  // ================= МИРОВЫЕ СПРАЙТЫ 24x32 (лобби, личная комната, тюрьма) =================
  function drawWorldHeadwear(ctx, s, dir, cx, topY) {
    if (s.hatType === "jotaro") {
      px(ctx, cx - 5, topY - 2, 10, 5, s.outfitMain);
      px(ctx, cx - 4, topY - 2, 7, 1, s.outfitLight);
      px(ctx, cx - 6, topY + 1, 12, 4, s.outfitMain);
      if (dir === "down") {
        px(ctx, cx - 1, topY + 1, 3, 2, s.goldBright);
        px(ctx, cx + 3, topY + 2, 2, 2, s.gold);
        px(ctx, cx - 6, topY + 5, 12, 2, "#140e24");
      } else if (dir === "right") {
        px(ctx, cx + 2, topY + 4, 6, 2, "#140e24");
        px(ctx, cx + 1, topY + 1, 2, 2, s.goldBright);
      } else {
        px(ctx, cx - 4, topY + 5, 8, 2, s.hair);
      }
    } else if (s.hatType === "fedora") {
      px(ctx, cx - 4, topY - 2, 8, 5, "#6b482c");
      px(ctx, cx - 3, topY - 2, 5, 2, "#8f633e");
      px(ctx, cx - 4, topY + 2, 8, 1, s.accent);
      px(ctx, cx - 7, topY + 3, 14, 2, "#593b24");
    } else if (s.hatType === "turban") {
      px(ctx, cx - 6, topY - 1, 12, 6, s.gold);
      px(ctx, cx - 5, topY - 2, 10, 2, s.goldBright);
      px(ctx, cx - 6, topY + 2, 12, 2, s.accent);
      if (dir === "down") px(ctx, cx - 1, topY + 1, 2, 2, s.outfitMid);
    } else if (s.hatType === "kakyoin") {
      px(ctx, cx - 5, topY, 10, 5, s.hair);
      px(ctx, cx - 4, topY - 1, 8, 2, s.hairLight);
      if (dir === "down") {
        px(ctx, cx - 5, topY + 4, 2, 5, s.hair);
        px(ctx, cx + 3, topY + 4, 2, 5, s.hair);
        px(ctx, cx - 3, topY + 4, 2, 3, s.hairLight);
      } else if (dir === "up") {
        px(ctx, cx - 5, topY + 4, 10, 5, s.hair);
      } else {
        px(ctx, cx - 5, topY + 3, 5, 6, s.hair);
        px(ctx, cx + 3, topY + 3, 3, 3, s.hairLight);
      }
    } else if (s.hatType === "polnareff") {
      px(ctx, cx - 4, topY - 5, 8, 9, s.hair);
      px(ctx, cx - 3, topY - 5, 6, 3, s.hairLight);
      px(ctx, cx - 4, topY + 3, 8, 2, "#b5bfd4");
    } else if (s.hatType === "dio") {
      px(ctx, cx - 6, topY - 2, 12, 6, s.hair);
      px(ctx, cx - 5, topY - 3, 10, 2, s.hairLight);
      px(ctx, cx - 5, topY + 3, 10, 2, s.accent);
      if (dir === "down") px(ctx, cx - 1, topY + 3, 2, 2, "#5ee665");
    } else if (s.hatType === "tophat") {
      px(ctx, cx - 4, topY - 5, 8, 8, "#302019");
      px(ctx, cx - 4, topY + 1, 8, 2, s.accent);
      px(ctx, cx - 7, topY + 3, 14, 2, "#291a14");
    } else if (s.hatType === "holly") {
      px(ctx, cx - 5, topY, 10, 6, s.hair);
      px(ctx, cx - 4, topY - 1, 8, 2, s.hairLight);
      px(ctx, cx - 6, topY + 4, 2, 6, s.hair);
      px(ctx, cx + 4, topY + 4, 2, 6, s.hair);
    } else if (s.hatType === "iggy") {
      px(ctx, cx - 5, topY + 1, 3, 4, s.skin);
      px(ctx, cx + 2, topY + 1, 3, 4, s.skin);
      px(ctx, cx - 4, topY + 2, 1, 2, "#e89ca8");
      px(ctx, cx + 3, topY + 2, 1, 2, "#e89ca8");
    }
  }

  function renderWorldFrame(specKey, dir, stepFrame) {
    const s = SPECS[specKey];
    const { canvas, ctx } = createSurface(24, 32);
    const cx = 12;
    const bob = stepFrame === 0 ? 0 : -1;

    if (s.isDog) {
      const lx = stepFrame === 1 ? -1 : stepFrame === 2 ? 1 : 0;
      px(ctx, cx - 6, 17 + bob, 12, 8, "#2b2327");
      px(ctx, cx - 3, 19 + bob, 6, 6, "#f7f1e6");
      px(ctx, cx - 5 + lx, 24, 3, 5, "#f7f1e6");
      px(ctx, cx + 2 - lx, 24, 3, 5, "#f7f1e6");
      px(ctx, cx - 5, 11 + bob, 10, 8, "#2b2327");
      px(ctx, cx - 2, 14 + bob, 4, 5, "#f7f1e6");
      if (dir !== "up") {
        px(ctx, cx - 3, 13 + bob, 2, 2, "#fff");
        px(ctx, cx + 1, 13 + bob, 2, 2, "#fff");
        px(ctx, cx - 2, 13 + bob, 1, 1, "#111");
        px(ctx, cx + 2, 13 + bob, 1, 1, "#111");
        px(ctx, cx - 1, 16 + bob, 2, 1, "#111");
      }
      drawWorldHeadwear(ctx, s, dir, cx, 7 + bob);
      return applyOutline(canvas, OUTLINE);
    }

    if (s.isBeetle) {
      drawEllipsePx(ctx, cx, 18 + bob, 7, 8, s.outfitMain);
      drawEllipsePx(ctx, cx, 16 + bob, 5, 5, s.outfitLight);
      px(ctx, cx - 10, 12 + bob, 6, 4, "rgba(210,235,255,0.6)");
      px(ctx, cx + 4, 12 + bob, 6, 4, "rgba(210,235,255,0.6)");
      px(ctx, cx - 2, 14 + bob, 2, 2, s.eye);
      px(ctx, cx + 1, 14 + bob, 2, 2, s.eye);
      px(ctx, cx - 4, 8 + bob, 2, 4, s.accent);
      px(ctx, cx + 2, 8 + bob, 2, 4, s.accent);
      return applyOutline(canvas, OUTLINE);
    }

    const leftLegDy = stepFrame === 1 ? -1 : stepFrame === 2 ? 1 : 0;
    const rightLegDy = stepFrame === 2 ? -1 : stepFrame === 1 ? 1 : 0;
    const bodyW = s.broad ? 10 : 8;
    const halfBody = bodyW / 2;
    const headTop = 6 + bob;
    const torsoTop = 16 + bob;

    if (dir === "down" || dir === "up") {
      px(ctx, cx - 4, 24 + leftLegDy, 3, 4, s.pants);
      px(ctx, cx - 4, 27 + leftLegDy, 3, 3, s.boots);
      px(ctx, cx + 1, 24 + rightLegDy, 3, 4, s.pants);
      px(ctx, cx + 1, 27 + rightLegDy, 3, 3, s.boots);
    } else {
      const swing = stepFrame === 1 ? 2 : stepFrame === 2 ? -2 : 0;
      px(ctx, cx - 2 - swing, 24, 3, 4, s.pants);
      px(ctx, cx - 2 - swing, 27, 4, 3, s.boots);
      px(ctx, cx - 1 + swing, 24, 3, 4, s.pantsLight);
      px(ctx, cx - 1 + swing, 27, 4, 3, s.bootsLight);
    }

    const torsoH = s.coatLong ? 10 : 8;
    px(ctx, cx - halfBody, torsoTop, bodyW, torsoH, s.outfitMain);
    px(ctx, cx - halfBody, torsoTop, 2, torsoH - 1, s.outfitMid);
    px(ctx, cx - halfBody, torsoTop, 3, 2, s.outfitLight);
    if (dir === "down") {
      px(ctx, cx - 2, torsoTop, 4, 7, s.accentDark);
      px(ctx, cx - 1, torsoTop, 2, 6, s.accent);
      if (s.scarf) px(ctx, cx - 4, torsoTop, 8, 2, s.scarf);
      if (s.cravat) px(ctx, cx - 1, torsoTop, 2, 5, s.cravat);
      px(ctx, cx - halfBody + 1, torsoTop + 6, bodyW - 2, 2, s.boots);
      px(ctx, cx - 1, torsoTop + 6, 2, 2, s.goldBright);
      if (s.hasChain) {
        px(ctx, cx - 3, torsoTop + 1, 2, 1, s.gold);
        px(ctx, cx - 2, torsoTop + 2, 2, 1, s.goldBright);
      }
      const armCol = s.sleeveless ? s.skin : s.outfitMain;
      px(ctx, cx - halfBody - 2, torsoTop + 1 + leftLegDy, 2, 6, armCol);
      px(ctx, cx - halfBody - 2, torsoTop + 6 + leftLegDy, 2, 2, s.skin);
      px(ctx, cx + halfBody, torsoTop + 1 + rightLegDy, 2, 6, armCol);
      px(ctx, cx + halfBody, torsoTop + 6 + rightLegDy, 2, 2, s.skin);
      if (s.flameHand) {
        px(ctx, cx + halfBody, torsoTop + 4 + rightLegDy, 2, 2, "#ff922e");
        px(ctx, cx + halfBody + 1, torsoTop + 3 + rightLegDy, 1, 2, "#fff09c");
      }
    } else if (dir === "up") {
      px(ctx, cx - 3, torsoTop + 1, 6, 1, s.outfitLight);
      px(ctx, cx - halfBody - 2, torsoTop + 1 + leftLegDy, 2, 6, s.sleeveless ? s.skinShade : s.outfitMid);
      px(ctx, cx + halfBody, torsoTop + 1 + rightLegDy, 2, 6, s.sleeveless ? s.skinShade : s.outfitMid);
    } else {
      px(ctx, cx - 3, torsoTop, 6, torsoH, s.outfitMain);
      px(ctx, cx + 2, torsoTop + 1, 2, 5, s.accent);
      px(ctx, cx - 1 + (stepFrame === 1 ? 1 : -1), torsoTop + 2, 3, 6, s.sleeveless ? s.skin : s.outfitMid);
    }

    if (dir === "up") {
      px(ctx, cx - 4, headTop + 3, 8, 7, s.hair);
      px(ctx, cx - 3, headTop + 4, 5, 2, s.hairLight);
    } else if (dir === "down") {
      px(ctx, cx - 4, headTop + 3, 8, 7, s.skin);
      px(ctx, cx - 4, headTop + 8, 8, 2, s.skinShade);
      px(ctx, cx - 3, headTop + 5, 2, 2, s.eye);
      px(ctx, cx - 3, headTop + 5, 1, 1, s.eyeWhite);
      px(ctx, cx + 1, headTop + 5, 2, 2, s.eye);
      px(ctx, cx + 1, headTop + 5, 1, 1, s.eyeWhite);
      if (s.beard) px(ctx, cx - 4, headTop + 7, 8, 3, "#e3d6c1");
      if (s.earrings) {
        px(ctx, cx - 5, headTop + 7, 1, 2, s.goldBright);
        px(ctx, cx + 4, headTop + 7, 1, 2, s.goldBright);
      }
      if (s.cherryEarrings) {
        px(ctx, cx - 5, headTop + 7, 1, 1, "#ff4040");
        px(ctx, cx + 4, headTop + 7, 1, 1, "#ff4040");
      }
    } else {
      px(ctx, cx - 3, headTop + 3, 7, 7, s.skin);
      px(ctx, cx - 3, headTop + 3, 3, 6, s.hair);
      px(ctx, cx + 2, headTop + 5, 2, 2, s.eye);
      px(ctx, cx + 2, headTop + 5, 1, 1, s.eyeWhite);
      if (s.beard) px(ctx, cx - 1, headTop + 7, 5, 3, "#e3d6c1");
    }

    drawWorldHeadwear(ctx, s, dir, cx, headTop - 1);
    return applyOutline(canvas, OUTLINE);
  }

  // ================= HFTF ПОЛНОРОСТОВЫЕ БОЕВЫЕ СПРАЙТЫ 48x64 =================
  // Pose: 0 = idle, 1 = stride, 2 = attack / lunge
  function renderBattleFighter(specKey, pose) {
    const s = SPECS[specKey];
    const { canvas, ctx } = createSurface(48, 64);

    if (s.isDog) {
      const lean = pose === 2 ? 4 : 0;
      const stride = pose === 1 ? 3 : 0;
      px(ctx, 11 + lean, 38, 22, 13, "#21191d");
      px(ctx, 16 + lean, 40, 12, 11, "#f7f1e6");
      px(ctx, 12 + stride, 49, 6, 12, "#f7f1e6");
      px(ctx, 25 - stride + lean, 49, 6, 12, "#f7f1e6");
      px(ctx, 23 + lean, 28, 14, 13, "#21191d");
      px(ctx, 30 + lean, 33, 7, 7, "#f7f1e6");
      px(ctx, 24 + lean, 21, 5, 9, "#21191d");
      px(ctx, 31 + lean, 22, 5, 8, "#21191d");
      px(ctx, 26 + lean, 24, 2, 4, "#f09ea8");
      px(ctx, 30 + lean, 32, 4, 3, "#fff");
      px(ctx, 32 + lean, 32, 2, 2, "#111");
      px(ctx, 35 + lean, 35, 3, 2, "#111");
      if (pose === 2) px(ctx, 35, 38, 10, 6, "#e6b868");
      return applyOutline(canvas, OUTLINE);
    }

    if (s.isBeetle) {
      const dive = pose === 2 ? 5 : 0;
      px(ctx, 6, 16, 18, 10, "rgba(210,235,255,0.55)");
      px(ctx, 12, 11, 14, 9, "rgba(255,210,180,0.45)");
      drawEllipsePx(ctx, 24 + dive, 32, 12, 15, s.outfitMain);
      drawEllipsePx(ctx, 26 + dive, 29, 8, 9, s.outfitLight);
      px(ctx, 28 + dive, 24, 5, 4, s.eye);
      px(ctx, 32 + dive, 14, 4, 12, s.accent);
      px(ctx, 35 + dive, 20, 6, 4, s.goldBright);
      px(ctx, 14 + dive, 44, 5, 10, s.outfitMain);
      px(ctx, 27 + dive, 45, 5, 10, s.accentDark);
      return applyOutline(canvas, OUTLINE);
    }

    const lean = pose === 2 ? 3 : 0;
    const stride = pose === 1 ? 4 : 0;
    const headY = pose === 2 ? 8 : 7;

    // Ноги (героическая широкая HFTF стойка)
    px(ctx, 12 - stride, 39, 9, 17, s.pants);
    px(ctx, 14 - stride, 39, 4, 16, s.pantsLight);
    px(ctx, 10 - stride, 55, 12, 6, s.boots);
    px(ctx, 11 - stride, 55, 6, 2, s.bootsLight);

    px(ctx, 26 + stride, 39, 9, 17, s.pants);
    px(ctx, 29 + stride, 39, 4, 16, s.pantsLight);
    px(ctx, 26 + stride, 55, 13, 6, s.boots);
    px(ctx, 28 + stride, 55, 6, 2, s.bootsLight);

    if (s.heartPads) {
      px(ctx, 15 - stride, 45, 5, 5, s.accent);
      px(ctx, 29 + stride, 45, 5, 5, s.accent);
    }

    // Длинный развевающийся плащ (Джотаро / Абдул / Какёин)
    if (s.coatLong) {
      px(ctx, 8 - (pose === 2 ? 3 : 0), 33, 12, 22, s.outfitMain);
      px(ctx, 9 - (pose === 2 ? 3 : 0), 34, 4, 18, s.outfitMid);
    }

    // Торс
    px(ctx, 15 + lean, 20, 17, 21, s.outfitMain);
    px(ctx, 17 + lean, 20, 5, 20, s.outfitMid);
    px(ctx, 16 + lean, 20, 15, 4, s.outfitLight);
    px(ctx, 23 + lean, 21, 7, 15, s.accentDark);
    px(ctx, 25 + lean, 21, 4, 14, s.accent);
    px(ctx, 15 + lean, 37, 18, 4, s.boots);
    px(ctx, 22 + lean, 37, 6, 4, s.gold);
    px(ctx, 23 + lean, 38, 3, 2, s.goldBright);
    if (s.hasChain) {
      px(ctx, 19 + lean, 22, 3, 3, s.gold);
      px(ctx, 21 + lean, 24, 3, 3, s.goldBright);
      px(ctx, 23 + lean, 26, 2, 2, s.goldDark);
    }
    if (s.scarf) {
      px(ctx, 16 + lean, 19, 15, 4, s.scarf);
      px(ctx, 10, 22, 8, 5, s.scarf);
    }

    // Задняя рука
    const armCol = s.sleeveless ? s.skin : s.outfitMid;
    px(ctx, 11 + lean, 22, 6, 14, s.sleeveless ? s.skinShade : s.outfitMain);
    px(ctx, 11 + lean, 34, 6, 5, s.skin);

    // Передняя рука (удар вперёд в pose === 2)
    if (pose === 2) {
      px(ctx, 29 + lean, 24, 14, 7, armCol);
      px(ctx, 39 + lean, 22, 7, 10, s.skin);
      px(ctx, 41 + lean, 24, 4, 6, s.goldBright);
      if (s.flameHand) {
        drawEllipsePx(ctx, 43, 26, 5, 5, "#ff7722");
        drawEllipsePx(ctx, 43, 26, 3, 3, "#fff09c");
      }
    } else {
      px(ctx, 28 + lean, 23, 7, 15, armCol);
      px(ctx, 29 + lean, 35, 6, 6, s.skin);
      if (s.flameHand) {
        px(ctx, 32, 32, 4, 4, "#ff8822");
        px(ctx, 33, 31, 2, 2, "#fff09c");
      }
    }

    // Голова и суровая аниме-тень HFTF
    px(ctx, 19 + lean, headY + 4, 11, 11, s.skin);
    px(ctx, 19 + lean, headY + 4, 4, 10, s.skinShade);
    px(ctx, 19 + lean, headY + 13, 11, 3, s.skinShade);
    px(ctx, 25 + lean, headY + 8, 4, 3, s.eyeWhite);
    px(ctx, 27 + lean, headY + 8, 2, 3, s.eye);
    px(ctx, 24 + lean, headY + 7, 6, 1, s.hair);
    if (s.beard) {
      px(ctx, 22 + lean, headY + 11, 8, 5, "#e6dac6");
      px(ctx, 24 + lean, headY + 13, 5, 3, "#b8a082");
    }
    if (s.earrings) px(ctx, 19 + lean, headY + 11, 2, 3, s.goldBright);
    if (s.cherryEarrings) px(ctx, 19 + lean, headY + 12, 2, 2, "#ff3838");

    // Головной убор / причёска
    if (s.hatType === "jotaro") {
      px(ctx, 17 + lean, headY - 2, 13, 8, s.outfitMain);
      px(ctx, 19 + lean, headY - 2, 8, 2, s.outfitLight);
      px(ctx, 26 + lean, headY + 5, 9, 3, "#120c24");
      px(ctx, 24 + lean, headY + 1, 4, 3, s.goldBright);
      px(ctx, 17 + lean, headY + 6, 4, 5, s.hair);
    } else if (s.hatType === "polnareff") {
      px(ctx, 18 + lean, headY - 6, 12, 12, s.hair);
      px(ctx, 20 + lean, headY - 6, 9, 5, s.hairLight);
      px(ctx, 18 + lean, headY + 5, 11, 2, "#b5bfd4");
    } else if (s.hatType === "dio") {
      px(ctx, 16 + lean, headY - 3, 16, 8, s.hair);
      px(ctx, 19 + lean, headY - 4, 12, 3, s.hairLight);
      px(ctx, 18 + lean, headY + 4, 13, 3, s.accent);
      px(ctx, 25 + lean, headY + 4, 4, 3, "#62f26d");
    } else if (s.hatType === "turban") {
      px(ctx, 16 + lean, headY - 2, 15, 8, s.gold);
      px(ctx, 18 + lean, headY - 3, 11, 3, s.goldBright);
      px(ctx, 17 + lean, headY + 3, 13, 3, s.accent);
      px(ctx, 24 + lean, headY + 1, 3, 3, s.outfitMid);
    } else if (s.hatType === "fedora") {
      px(ctx, 18 + lean, headY - 3, 11, 7, "#6b482c");
      px(ctx, 18 + lean, headY + 2, 11, 2, s.accent);
      px(ctx, 14 + lean, headY + 4, 21, 3, "#543722");
    } else if (s.hatType === "kakyoin") {
      px(ctx, 17 + lean, headY, 13, 7, s.hair);
      px(ctx, 19 + lean, headY - 1, 10, 3, s.hairLight);
      px(ctx, 27 + lean, headY + 6, 4, 4, s.hair);
      px(ctx, 17 + lean, headY + 6, 4, 7, s.hair);
    } else {
      px(ctx, 17 + lean, headY - 2, 13, 8, s.hair);
      px(ctx, 19 + lean, headY - 2, 8, 2, s.hairLight);
    }

    return applyOutline(canvas, OUTLINE);
  }

  // ================= HFTF ДРАМАТИЧНЫЕ ПОРТРЕТЫ 48x48 (в духе скринов 2 и 4) =================
  function renderDramaticPortrait(specKey) {
    const s = SPECS[specKey];
    const { canvas, ctx } = createSurface(48, 48);

    // Диагональный драматичный фон
    px(ctx, 0, 0, 48, 48, s.bgA);
    ctx.fillStyle = s.bgB;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(36, 0); ctx.lineTo(14, 48); ctx.lineTo(0, 48);
    ctx.closePath(); ctx.fill();
    // Спидлайны
    px(ctx, 2, 4, 26, 2, "rgba(255,255,255,0.14)");
    px(ctx, 6, 12, 32, 1, "rgba(255,255,255,0.18)");
    px(ctx, 0, 36, 40, 2, "rgba(255,255,255,0.12)");

    if (s.isDog) {
      px(ctx, 10, 14, 28, 28, "#21191d");
      px(ctx, 18, 26, 12, 16, "#f7f1e6");
      px(ctx, 10, 6, 8, 12, "#21191d");
      px(ctx, 30, 6, 8, 12, "#21191d");
      px(ctx, 15, 22, 8, 5, "#fff");
      px(ctx, 27, 22, 8, 5, "#fff");
      px(ctx, 18, 23, 4, 4, "#111");
      px(ctx, 30, 23, 4, 4, "#111");
      px(ctx, 22, 30, 5, 4, "#0d070a");
    } else if (s.isBeetle) {
      drawEllipsePx(ctx, 24, 28, 16, 16, "#21161e");
      drawEllipsePx(ctx, 24, 24, 12, 11, s.outfitLight);
      px(ctx, 14, 22, 8, 5, "#ff3624");
      px(ctx, 26, 22, 8, 5, "#ff3624");
      px(ctx, 16, 23, 3, 2, "#fff0a8");
      px(ctx, 28, 23, 3, 2, "#fff0a8");
    } else {
      // Плечи / воротник
      px(ctx, 4, 34, 40, 14, s.outfitMain);
      px(ctx, 4, 34, 10, 14, s.outfitLight);
      px(ctx, 16, 34, 16, 14, s.accentDark);
      px(ctx, 19, 34, 10, 14, s.accent);
      if (s.hasChain) {
        px(ctx, 11, 35, 5, 4, s.goldBright);
        px(ctx, 15, 38, 5, 4, s.gold);
        px(ctx, 19, 41, 4, 4, s.goldDark);
      }
      if (s.scarf) px(ctx, 11, 33, 26, 6, s.scarf);

      // Лицо с контрастной тенью HFTF (как на скринах 2 и 4)
      px(ctx, 12, 13, 24, 22, s.skin);
      px(ctx, 12, 13, 10, 22, "#1c0e21"); // резкая комиксная полутень
      px(ctx, 14, 28, 22, 7, s.skinShade);
      // Блестящие решительные глаза
      px(ctx, 15, 20, 8, 5, "#1a0e1f");
      px(ctx, 17, 21, 5, 3, s.eyeWhite);
      px(ctx, 19, 21, 3, 3, s.eye);
      px(ctx, 26, 20, 9, 5, s.eyeWhite);
      px(ctx, 28, 20, 5, 5, s.eye);
      px(ctx, 29, 21, 2, 2, "#ffffff");
      // Резкие брови
      px(ctx, 14, 18, 10, 2, "#140b18");
      px(ctx, 26, 18, 10, 2, "#140b18");
      // Нос и рот
      px(ctx, 24, 25, 3, 3, s.skinShade);
      px(ctx, 20, 30, 10, 2, "#1c0d14");
      if (s.beard) {
        px(ctx, 13, 28, 22, 9, "#e6dac6");
        px(ctx, 17, 32, 14, 5, "#bba384");
      }
      if (s.earrings) px(ctx, 36, 25, 3, 5, s.goldBright);
      if (s.cherryEarrings) px(ctx, 36, 26, 3, 3, "#ff3838");

      // Головные уборы и волосы
      if (s.hatType === "jotaro") {
        px(ctx, 8, 4, 30, 12, s.outfitMain);
        px(ctx, 11, 4, 18, 4, s.outfitLight);
        px(ctx, 7, 13, 33, 4, "#120c21");
        px(ctx, 20, 6, 7, 6, s.goldBright);
        px(ctx, 29, 7, 6, 5, s.gold);
      } else if (s.hatType === "polnareff") {
        px(ctx, 10, 0, 28, 15, s.hair);
        px(ctx, 14, 0, 20, 6, s.hairLight);
        px(ctx, 10, 13, 28, 3, "#a8b6cc");
      } else if (s.hatType === "dio") {
        px(ctx, 6, 2, 36, 13, s.hair);
        px(ctx, 12, 1, 24, 5, s.hairLight);
        px(ctx, 10, 12, 28, 4, s.accent);
        px(ctx, 22, 12, 6, 5, "#69ff70");
        // Резкий светящийся взгляд Shadow DIO
        px(ctx, 17, 21, 5, 3, "#ffcf54");
      } else if (s.hatType === "turban") {
        px(ctx, 8, 3, 32, 12, s.gold);
        px(ctx, 12, 2, 22, 4, s.goldBright);
        px(ctx, 9, 10, 30, 4, s.accent);
        px(ctx, 21, 5, 6, 6, s.outfitMid);
      } else if (s.hatType === "fedora") {
        px(ctx, 12, 2, 24, 10, "#6b482c");
        px(ctx, 12, 9, 24, 3, s.accent);
        px(ctx, 4, 11, 40, 4, "#4a301e");
      } else if (s.hatType === "kakyoin") {
        px(ctx, 9, 3, 30, 12, s.hair);
        px(ctx, 13, 2, 20, 5, s.hairLight);
        px(ctx, 29, 13, 7, 13, s.hair);
        px(ctx, 10, 13, 6, 14, s.hair);
      } else if (s.hatType === "tophat") {
        px(ctx, 12, 0, 24, 11, "#2b1c16");
        px(ctx, 12, 8, 24, 3, s.accent);
        px(ctx, 5, 11, 38, 4, "#211510");
      } else {
        px(ctx, 9, 4, 30, 12, s.hair);
        px(ctx, 13, 3, 20, 5, s.hairLight);
      }
    }

    // Золотая рамка
    ctx.strokeStyle = "#f5c74c";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 46, 46);
    return canvas;
  }

  // ================= ПОЛНОРОСТОВЫЕ СПРАЙТЫ СТЕНДОВ 48x64 =================
  function renderStandSprite(standId) {
    const { canvas, ctx } = createSurface(48, 64);

    if (standId === "star_platinum") {
      // Star Platinum (зелёно-бирюзовый тон с золотыми наплечниками, как на скрине 3)
      px(ctx, 12, 6, 22, 11, "#212e45");
      px(ctx, 15, 4, 16, 6, "#3b5270");
      px(ctx, 17, 11, 14, 11, "#7cc4a3");
      px(ctx, 14, 16, 20, 3, "#f5c74c");
      px(ctx, 23, 14, 6, 3, "#fff09c");
      px(ctx, 11, 21, 26, 22, "#74bfa1");
      px(ctx, 15, 22, 10, 18, "#a6e6c9");
      px(ctx, 9, 20, 9, 8, "#f5c74c");
      px(ctx, 30, 20, 9, 8, "#f5c74c");
      px(ctx, 12, 41, 10, 16, "#5a9c85");
      px(ctx, 26, 41, 10, 16, "#5a9c85");
      px(ctx, 14, 46, 6, 5, "#d64545");
      px(ctx, 28, 46, 6, 5, "#d64545");
      px(ctx, 32, 26, 12, 8, "#74bfa1");
      px(ctx, 38, 25, 7, 10, "#f5c74c");
      px(ctx, 17, 15, 6, 3, "#fff");
      px(ctx, 25, 15, 6, 3, "#fff");
    } else if (standId === "hermit_purple") {
      // Светящиеся лозы Хамона
      ctx.strokeStyle = "#c052e0";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(10, 56); ctx.bezierCurveTo(6, 36, 42, 34, 34, 10);
      ctx.moveTo(18, 52); ctx.bezierCurveTo(38, 42, 8, 20, 40, 26);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        px(ctx, 12 + (i * 7) % 26, 14 + (i * 9) % 34, 4, 4, "#ffe878");
      }
    } else if (standId === "magicians_red") {
      px(ctx, 16, 6, 16, 14, "#d93624");
      px(ctx, 29, 12, 10, 6, "#f7ca3e");
      px(ctx, 12, 18, 24, 24, "#bf2b21");
      px(ctx, 16, 20, 14, 18, "#f05829");
      drawEllipsePx(ctx, 24, 42, 14, 14, "#ff7722");
      drawEllipsePx(ctx, 24, 44, 9, 10, "#ffe066");
      px(ctx, 32, 22, 12, 8, "#ff992e");
      px(ctx, 25, 10, 4, 3, "#fff3a6");
    } else if (standId === "hierophant_green") {
      drawEllipsePx(ctx, 24, 15, 9, 9, "#2ebd6d");
      px(ctx, 17, 13, 14, 3, "#e8fff0");
      px(ctx, 14, 23, 20, 21, "#279958");
      px(ctx, 18, 24, 12, 18, "#4bf095");
      px(ctx, 14, 28, 20, 2, "#e8fff0");
      px(ctx, 14, 36, 20, 2, "#e8fff0");
      px(ctx, 31, 27, 12, 6, "#4bf095");
      px(ctx, 39, 25, 5, 5, "#96ffcb");
    } else if (standId === "silver_chariot") {
      px(ctx, 18, 5, 12, 14, "#dce7f7");
      px(ctx, 19, 2, 10, 4, "#ffffff");
      px(ctx, 22, 11, 8, 3, "#365080");
      px(ctx, 14, 19, 20, 22, "#bccbe0");
      px(ctx, 17, 21, 14, 16, "#edf4ff");
      px(ctx, 15, 41, 7, 17, "#9eb0c9");
      px(ctx, 26, 41, 7, 17, "#9eb0c9");
      // Блестящая рапира
      px(ctx, 30, 27, 17, 2, "#ffffff");
      px(ctx, 30, 25, 3, 6, "#f5c74c");
    } else if (standId === "the_fool") {
      drawEllipsePx(ctx, 24, 34, 16, 15, "#e0b15e");
      drawEllipsePx(ctx, 24, 26, 13, 11, "#f7d58b");
      px(ctx, 10, 12, 10, 12, "#fff2cf");
      px(ctx, 28, 12, 10, 12, "#fff2cf");
      px(ctx, 19, 22, 4, 4, "#241914");
      px(ctx, 28, 22, 4, 4, "#241914");
      px(ctx, 11, 46, 8, 10, "#9e6b2e");
      px(ctx, 29, 46, 8, 10, "#9e6b2e");
    } else if (standId === "the_world") {
      // The World (золотой титан с зелёными сердцами и баллонами!)
      px(ctx, 11, 14, 6, 14, "#cfd9e6");
      px(ctx, 16, 5, 16, 14, "#f5be2a");
      px(ctx, 18, 5, 12, 4, "#ffec80");
      px(ctx, 22, 11, 8, 4, "#e63535");
      px(ctx, 12, 19, 24, 23, "#e8ad1e");
      px(ctx, 16, 21, 14, 16, "#ffda54");
      px(ctx, 17, 36, 14, 5, "#46a84c");
      px(ctx, 14, 41, 9, 17, "#d49b17");
      px(ctx, 25, 41, 9, 17, "#d49b17");
      px(ctx, 16, 46, 5, 5, "#46a84c");
      px(ctx, 27, 46, 5, 5, "#46a84c");
      px(ctx, 31, 24, 12, 8, "#ffda54");
      px(ctx, 39, 23, 6, 10, "#46a84c");
    } else {
      // Tower of Gray
      drawEllipsePx(ctx, 24, 30, 14, 16, "#362028");
      px(ctx, 8, 16, 14, 10, "rgba(255,90,54,0.55)");
      px(ctx, 29, 24, 12, 4, "#ff5a36");
      px(ctx, 24, 20, 6, 4, "#ffe673");
    }

    return applyOutline(canvas, OUTLINE);
  }

  function renderStandPortrait(standId) {
    const { canvas, ctx } = createSurface(48, 48);
    px(ctx, 0, 0, 48, 48, "#160d24");
    const spr = renderStandSprite(standId);
    ctx.drawImage(spr, 0, -2, 48, 60);
    ctx.strokeStyle = "#b98cff";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 46, 46);
    return canvas;
  }

  function buildAllStands() {
    const ids = [
      "star_platinum",
      "hermit_purple",
      "magicians_red",
      "hierophant_green",
      "silver_chariot",
      "the_fool",
      "the_world",
      "tower_of_gray",
    ];
    const stands = {};
    for (const id of ids) {
      const right = renderStandSprite(id);
      stands[id] = {
        right,
        left: mirrorCanvas(right),
        portrait: renderStandPortrait(id),
      };
    }
    return stands;
  }

  function buildAllCharacters() {
    const stands = buildAllStands();
    const cache = {};
    for (const key of Object.keys(SPECS)) {
      const rightFrames = [0, 1, 2].map((f) => renderWorldFrame(key, "right", f));
      const battleRight = [0, 1, 2].map((f) => renderBattleFighter(key, f));
      const battlePortrait = renderDramaticPortrait(key);
      const stand = stands[SPECS[key].defaultStand] || stands.star_platinum;
      cache[key] = {
        down: [0, 1, 2].map((f) => renderWorldFrame(key, "down", f)),
        up: [0, 1, 2].map((f) => renderWorldFrame(key, "up", f)),
        right: rightFrames,
        left: rightFrames.map((c) => mirrorCanvas(c)),
        portrait: battlePortrait,
        battlePortrait,
        battleRight,
        battleLeft: battleRight.map((c) => mirrorCanvas(c)),
        standRight: stand.right,
        standLeft: stand.left,
      };
    }
    return cache;
  }

  window.BW.CharacterSprites = {
    build: buildAllCharacters,
    buildStands: buildAllStands,
  };
})();