(function () {
  "use strict";

  window.BW = window.BW || {};
  const { createSurface, px, drawEllipsePx, applyOutline, mirrorCanvas } = window.BW.Pix;
  const OUTLINE = "#0b0612";

  const SPECS = {
    jotaro: {
      skin: "#f3cb9e", skinShade: "#d49a6e", hair: "#20192b", hairLight: "#3b3152",
      outfitMain: "#241d42", outfitMid: "#392e6b", outfitLight: "#584a96",
      accent: "#d64587", accentDark: "#8f2454", gold: "#f5c74c", goldBright: "#fff09c",
      goldDark: "#a67016", boots: "#36201a", bootsLight: "#593429", eye: "#3e78d9",
      eyeWhite: "#fff8eb", pants: "#2b244d", pantsLight: "#463b7a",
      hatType: "jotaro", coatLong: true, hasChain: true, broad: true, defaultStand: "star_platinum",
      bgA: "#1c1338", bgB: "#4e338a",
    },
    joseph: {
      skin: "#edc296", skinShade: "#cc9463", hair: "#9e7c58", hairLight: "#c7a47b",
      outfitMain: "#d8b482", outfitMid: "#e8cb9c", outfitLight: "#f7e5c2",
      accent: "#9e3b2e", accentDark: "#6e251d", gold: "#e5a935", goldBright: "#ffdf85",
      goldDark: "#9c6614", boots: "#54331f", bootsLight: "#784c30", eye: "#347858",
      eyeWhite: "#fff5e3", pants: "#6e5135", pantsLight: "#8f6b47",
      hatType: "fedora", beard: true, scarf: "#f2e2c2", broad: true, defaultStand: "hermit_purple",
      bgA: "#2b1630", bgB: "#7a3875",
    },
    avdol: {
      skin: "#9c6240", skinShade: "#6e4028", hair: "#2b1c17", hairLight: "#452d25",
      outfitMain: "#a32927", outfitMid: "#c73930", outfitLight: "#e86443",
      accent: "#f5a631", accentDark: "#a85c16", gold: "#f7cd4d", goldBright: "#fff0a3",
      goldDark: "#a66d14", boots: "#542a1b", bootsLight: "#7d4129", eye: "#331a12",
      eyeWhite: "#fff4e0", pants: "#61201d", pantsLight: "#8a322d",
      hatType: "turban", coatLong: true, earrings: true, flameHand: true, broad: true,
      defaultStand: "magicians_red", bgA: "#33110c", bgB: "#a63814",
    },
    kakyoin: {
      skin: "#f7d4ae", skinShade: "#d9a477", hair: "#d63e38", hairLight: "#f27261",
      outfitMain: "#2b5e42", outfitMid: "#3c805a", outfitLight: "#5eab7d",
      accent: "#e3b342", accentDark: "#966b18", gold: "#f5c654", goldBright: "#ffe699",
      goldDark: "#9e6914", boots: "#4a2e20", bootsLight: "#704832", eye: "#6b3d85",
      eyeWhite: "#fff5e3", pants: "#284f39", pantsLight: "#3b7353",
      hatType: "kakyoin", coatLong: true, cherryEarrings: true, broad: false,
      defaultStand: "hierophant_green", bgA: "#0e2920", bgB: "#257853",
    },
    polnareff: {
      skin: "#f5cfa8", skinShade: "#d19b72", hair: "#d8dfed", hairLight: "#ffffff",
      outfitMain: "#4d2c4f", outfitMid: "#704073", outfitLight: "#9c5fa1",
      accent: "#f2e5bd", accentDark: "#c9b583", gold: "#f5c74c", goldBright: "#ffe89e",
      goldDark: "#9c6d14", boots: "#4a434a", bootsLight: "#706670", eye: "#2f6bb8",
      eyeWhite: "#fff8eb", pants: "#e6dbb8", pantsLight: "#faf2d7",
      hatType: "polnareff", earrings: true, sleeveless: true, broad: true,
      defaultStand: "silver_chariot", bgA: "#1c2238", bgB: "#4b6096",
    },
    iggy: {
      skin: "#2c2428", skinShade: "#1c1518", hair: "#f5efe6", hairLight: "#ffffff",
      outfitMain: "#2c2428", outfitMid: "#473c42", outfitLight: "#f5efe6",
      accent: "#e6b868", accentDark: "#9c7032", gold: "#f5c74c", goldBright: "#ffe89e",
      goldDark: "#9c6d14", boots: "#e8dfd2", bootsLight: "#ffffff", eye: "#211512",
      eyeWhite: "#fff9f0", pants: "#f2ece4", pantsLight: "#ffffff",
      hatType: "iggy", isDog: true, broad: false, defaultStand: "the_fool",
      bgA: "#362514", bgB: "#8f632b",
    },
    dio: {
      skin: "#f2c89b", skinShade: "#c99262", hair: "#f0c948", hairLight: "#fff099",
      outfitMain: "#262129", outfitMid: "#3c3542", outfitLight: "#574e61",
      accent: "#4aa64e", accentDark: "#2d6b31", gold: "#f5be2a", goldBright: "#ffec7d",
      goldDark: "#9e6f0c", boots: "#e6ad20", bootsLight: "#ffd65c", eye: "#e63535",
      eyeWhite: "#ffe9c2", pants: "#e6a81c", pantsLight: "#ffce42",
      hatType: "dio", sleeveless: true, heartPads: true, broad: true,
      defaultStand: "the_world", bgA: "#1d0c24", bgB: "#7a5314",
    },
    speedwagon: {
      skin: "#f0c59c", skinShade: "#cc9669", hair: "#d49a3f", hairLight: "#f0c46c",
      outfitMain: "#5e3c28", outfitMid: "#7d5235", outfitLight: "#a16e46",
      accent: "#d97d27", accentDark: "#8f4614", gold: "#f5c851", goldBright: "#ffeaa3",
      goldDark: "#a16d16", boots: "#331e16", bootsLight: "#543426", eye: "#211612",
      eyeWhite: "#fff5e3", pants: "#4d3020", pantsLight: "#6b442d",
      hatType: "tophat", scar: true, cravat: "#e6b873", broad: false,
      defaultStand: "hermit_purple", bgA: "#2b1912", bgB: "#6e4026",
    },
    holly: {
      skin: "#fae0c5", skinShade: "#dfb18d", hair: "#f2cf78", hairLight: "#fff0b3",
      outfitMain: "#e07b92", outfitMid: "#f09cae", outfitLight: "#ffc4d0",
      accent: "#fff5e8", accentDark: "#d4bcae", gold: "#f5c851", goldBright: "#ffeaa3",
      goldDark: "#a16d16", boots: "#8c5448", bootsLight: "#b57465", eye: "#4ca67a",
      eyeWhite: "#ffffff", pants: "#d4a88c", pantsLight: "#ebc6ae",
      hatType: "holly", broad: false, defaultStand: "star_platinum",
      bgA: "#3b1c29", bgB: "#8f4263",
    },
    tower_boss: {
      skin: "#3b2c36", skinShade: "#21171f", hair: "#5c2b26", hairLight: "#8c3d30",
      outfitMain: "#2b2129", outfitMid: "#473742", outfitLight: "#705360",
      accent: "#ff5a36", accentDark: "#a62417", gold: "#ffae36", goldBright: "#ffe680",
      goldDark: "#944c10", boots: "#1c1317", bootsLight: "#3b2730", eye: "#ff3324",
      eyeWhite: "#ffe6a6", pants: "#241920", pantsLight: "#3b2934",
      hatType: "beetle", isBeetle: true, broad: false, defaultStand: "tower_of_gray",
      bgA: "#1c0e1c", bgB: "#6e1c26",
    },
    dark_moon: {
      skin: "#e8b891", skinShade: "#b8825e", hair: "#2b3847", hairLight: "#4c627d",
      outfitMain: "#1f3e66", outfitMid: "#2e5f9c", outfitLight: "#5594d9",
      accent: "#b5f2ff", accentDark: "#4689b8", gold: "#f5c74c", goldBright: "#ffe89e",
      goldDark: "#9c6d14", boots: "#1c2838", bootsLight: "#354a66", eye: "#69e8ff",
      eyeWhite: "#e8fbff", pants: "#1b2e4a", pantsLight: "#2e4b73",
      hatType: "captain", broad: true, defaultStand: "dark_blue_moon",
      bgA: "#0c1f36", bgB: "#1e679c",
    },
    strength_ape: {
      skin: "#59483e", skinShade: "#362b24", hair: "#29201c", hairLight: "#4a3b34",
      outfitMain: "#2b3242", outfitMid: "#454f69", outfitLight: "#7584a6",
      accent: "#e3593a", accentDark: "#962e1b", gold: "#f5c74c", goldBright: "#ffe89e",
      goldDark: "#9c6d14", boots: "#211917", bootsLight: "#3d302c", eye: "#ff5a36",
      eyeWhite: "#ffe8cc", pants: "#242836", pantsLight: "#3f465c",
      hatType: "captain", broad: true, defaultStand: "strength_ship",
      bgA: "#1c1f29", bgB: "#4e5c78",
    },
    ebony_devil: {
      skin: "#d1b3a3", skinShade: "#947467", hair: "#241929", hairLight: "#4b3554",
      outfitMain: "#361e40", outfitMid: "#5c2f6b", outfitLight: "#8a489c",
      accent: "#ff4763", accentDark: "#a61e39", gold: "#d4c3b8", goldBright: "#ffffff",
      goldDark: "#70625a", boots: "#24131c", bootsLight: "#472536", eye: "#ff3352",
      eyeWhite: "#ffdbe0", pants: "#2b1633", pantsLight: "#4a2857",
      hatType: "kakyoin", broad: false, defaultStand: "ebony_devil",
      bgA: "#240e2e", bgB: "#781d4e",
    },
    yellow_temp: {
      skin: "#f0c69c", skinShade: "#c49468", hair: "#b8442e", hairLight: "#e06d4a",
      outfitMain: "#a37b17", outfitMid: "#e0b024", outfitLight: "#ffe15e",
      accent: "#ff7e29", accentDark: "#a64410", gold: "#ffec7d", goldBright: "#ffffff",
      goldDark: "#a68514", boots: "#543a18", bootsLight: "#7d5724", eye: "#f2a618",
      eyeWhite: "#fff8db", pants: "#6b5012", pantsLight: "#9c751a",
      hatType: "dio", broad: true, defaultStand: "yellow_temperance",
      bgA: "#36260a", bgB: "#a67c14",
    },
  };

  let cachedStands = null;

  // ================= МИРОВЫЕ СПРАЙТЫ 24x32 =================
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
    } else if (s.hatType === "captain") {
      px(ctx, cx - 6, topY - 2, 12, 5, "#f0f4ff");
      px(ctx, cx - 6, topY + 2, 12, 2, "#1c2838");
      if (dir === "down") px(ctx, cx - 1, topY, 2, 2, s.goldBright);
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

  // ================= HFTF КРУПНЫЕ ПОЛНОРОСТОВЫЕ БОЕВЫЕ СПРАЙТЫ 64x96 =================
  // pose: 0=стойка, 1=шаг, 2=удар рукой, 3=тяжёлый/удар ногой
  function renderBattleFighter(specKey, pose) {
    const s = SPECS[specKey];
    const { canvas, ctx } = createSurface(64, 96);

    if (s.isDog) {
      const lx = pose === 2 ? 6 : pose === 3 ? 4 : 0;
      const stride = pose === 1 ? 5 : 0;
      px(ctx, 14 + lx, 56, 30, 20, "#21191d");
      px(ctx, 21 + lx, 60, 16, 16, "#f7f1e6");
      px(ctx, 15 + stride, 72, 8, 19, "#f7f1e6");
      px(ctx, 35 - stride + lx, 72, 8, 19, "#f7f1e6");
      px(ctx, 13 + stride, 87, 11, 5, "#dcd1c3");
      px(ctx, 35 - stride + lx, 87, 11, 5, "#dcd1c3");
      px(ctx, 30 + lx, 39, 20, 20, "#21191d");
      px(ctx, 40 + lx, 46, 10, 11, "#f7f1e6");
      px(ctx, 32 + lx, 28, 7, 13, "#21191d");
      px(ctx, 43 + lx, 29, 7, 12, "#21191d");
      px(ctx, 34 + lx, 32, 3, 6, "#f09ea8");
      px(ctx, 41 + lx, 44, 6, 4, "#ffffff");
      px(ctx, 44 + lx, 44, 3, 3, "#111");
      px(ctx, 48 + lx, 49, 4, 3, "#111");
      if (pose >= 2) {
        px(ctx, 46, 56, 14, 9, "#ebc06e");
        px(ctx, 50, 58, 9, 5, "#fff0b3");
      }
      return applyOutline(canvas, OUTLINE);
    }

    if (s.isBeetle) {
      const dive = pose >= 2 ? 7 : 0;
      px(ctx, 6, 22, 26, 15, "rgba(210,235,255,0.58)");
      px(ctx, 14, 14, 20, 13, "rgba(255,190,150,0.48)");
      drawEllipsePx(ctx, 32 + dive, 48, 16, 22, s.outfitMain);
      drawEllipsePx(ctx, 35 + dive, 43, 10, 13, s.outfitLight);
      px(ctx, 38 + dive, 36, 7, 6, s.eye);
      px(ctx, 44 + dive, 20, 6, 18, s.accent);
      px(ctx, 48 + dive, 29, 10, 6, s.goldBright);
      px(ctx, 18 + dive, 68, 7, 15, s.outfitMain);
      px(ctx, 37 + dive, 69, 7, 15, s.accentDark);
      return applyOutline(canvas, OUTLINE);
    }

    const lean = pose === 2 ? 4 : pose === 3 ? 6 : 0;
    const stride = pose === 1 ? 6 : 0;
    const headY = pose === 2 ? 12 : pose === 3 ? 11 : 10;

    // Задняя нога
    px(ctx, 16 - stride, 58, 12, 25, s.pants);
    px(ctx, 18 - stride, 58, 5, 24, s.pantsLight);
    px(ctx, 13 - stride, 82, 16, 9, s.boots);
    px(ctx, 14 - stride, 82, 8, 3, s.bootsLight);

    // Передняя нога (в pose === 3 высокий мощный кик!)
    if (pose === 3) {
      px(ctx, 31, 56, 22, 10, s.pantsLight);
      px(ctx, 49, 54, 11, 11, s.boots);
      px(ctx, 51, 55, 7, 4, s.bootsLight);
    } else {
      px(ctx, 35 + stride, 58, 12, 25, s.pants);
      px(ctx, 38 + stride, 58, 6, 24, s.pantsLight);
      px(ctx, 35 + stride, 82, 18, 9, s.boots);
      px(ctx, 38 + stride, 82, 9, 3, s.bootsLight);
    }

    if (s.heartPads) {
      px(ctx, 19 - stride, 67, 6, 6, s.accent);
      if (pose !== 3) px(ctx, 38 + stride, 67, 6, 6, s.accent);
    }

    // Длинный развевающийся плащ (Джотаро / Абдул / Какёин)
    if (s.coatLong) {
      px(ctx, 9 - (pose >= 2 ? 4 : 0), 48, 18, 36, s.outfitMain);
      px(ctx, 11 - (pose >= 2 ? 4 : 0), 50, 6, 30, s.outfitMid);
      px(ctx, 10 - (pose >= 2 ? 4 : 0), 76, 15, 3, s.outfitLight);
    }

    // Торс с чётким аниме-силуэтом
    px(ctx, 20 + lean, 30, 24, 30, s.outfitMain);
    px(ctx, 22 + lean, 30, 8, 28, s.outfitMid);
    px(ctx, 21 + lean, 30, 22, 6, s.outfitLight);
    px(ctx, 31 + lean, 32, 10, 21, s.accentDark);
    px(ctx, 33 + lean, 32, 6, 19, s.accent);
    px(ctx, 20 + lean, 54, 24, 6, s.boots);
    px(ctx, 30 + lean, 54, 8, 6, s.gold);
    px(ctx, 32 + lean, 55, 4, 3, s.goldBright);
    if (s.hasChain) {
      px(ctx, 25 + lean, 33, 5, 4, s.gold);
      px(ctx, 28 + lean, 37, 5, 4, s.goldBright);
      px(ctx, 31 + lean, 41, 4, 3, s.goldDark);
    }
    if (s.scarf) {
      px(ctx, 21 + lean, 28, 22, 6, s.scarf);
      px(ctx, 10, 32, 13, 8, s.scarf);
    }

    // Задняя рука
    const armCol = s.sleeveless ? s.skin : s.outfitMid;
    px(ctx, 14 + lean, 32, 8, 20, s.sleeveless ? s.skinShade : s.outfitMain);
    px(ctx, 14 + lean, 50, 8, 7, s.skin);

    // Передняя рука (мощный выпад кулаком вперёд в pose === 2!)
    if (pose === 2) {
      px(ctx, 38 + lean, 34, 19, 10, armCol);
      px(ctx, 51 + lean, 31, 10, 14, s.skin);
      px(ctx, 54 + lean, 33, 6, 9, s.goldBright);
      if (s.flameHand) {
        drawEllipsePx(ctx, 56, 38, 7, 7, "#ff7722");
        drawEllipsePx(ctx, 56, 38, 4, 4, "#fff2a8");
      }
    } else {
      px(ctx, 39 + lean, 34, 9, 21, armCol);
      px(ctx, 40 + lean, 52, 8, 8, s.skin);
      if (s.flameHand) {
        px(ctx, 43 + lean, 48, 6, 6, "#ff8822");
        px(ctx, 45 + lean, 46, 3, 3, "#fff09c");
      }
    }

    // Голова и резкая тень HFTF
    px(ctx, 25 + lean, headY + 6, 15, 16, s.skin);
    px(ctx, 25 + lean, headY + 6, 6, 14, s.skinShade);
    px(ctx, 26 + lean, headY + 18, 14, 4, s.skinShade);
    px(ctx, 33 + lean, headY + 11, 6, 4, s.eyeWhite);
    px(ctx, 36 + lean, headY + 11, 3, 4, s.eye);
    px(ctx, 32 + lean, headY + 9, 8, 2, s.hair);
    if (s.beard) {
      px(ctx, 29 + lean, headY + 16, 12, 7, "#e6dac6");
      px(ctx, 32 + lean, headY + 19, 7, 4, "#b8a082");
    }
    if (s.earrings) px(ctx, 25 + lean, headY + 16, 3, 4, s.goldBright);
    if (s.cherryEarrings) px(ctx, 25 + lean, headY + 17, 3, 3, "#ff3838");

    // Головной убор / причёска
    if (s.hatType === "jotaro") {
      px(ctx, 22 + lean, headY - 3, 19, 11, s.outfitMain);
      px(ctx, 25 + lean, headY - 3, 11, 3, s.outfitLight);
      px(ctx, 34 + lean, headY + 7, 13, 4, "#120c24");
      px(ctx, 32 + lean, headY + 1, 6, 4, s.goldBright);
      px(ctx, 22 + lean, headY + 8, 6, 7, s.hair);
    } else if (s.hatType === "polnareff") {
      px(ctx, 24 + lean, headY - 10, 17, 18, s.hair);
      px(ctx, 27 + lean, headY - 10, 12, 7, s.hairLight);
      px(ctx, 24 + lean, headY + 6, 16, 3, "#b5bfd4");
    } else if (s.hatType === "dio") {
      px(ctx, 21 + lean, headY - 5, 22, 11, s.hair);
      px(ctx, 25 + lean, headY - 6, 16, 4, s.hairLight);
      px(ctx, 23 + lean, headY + 5, 19, 4, s.accent);
      px(ctx, 33 + lean, headY + 5, 5, 4, "#62f26d");
    } else if (s.hatType === "turban") {
      px(ctx, 21 + lean, headY - 3, 21, 11, s.gold);
      px(ctx, 24 + lean, headY - 5, 15, 4, s.goldBright);
      px(ctx, 22 + lean, headY + 4, 19, 4, s.accent);
      px(ctx, 32 + lean, headY + 1, 5, 5, s.outfitMid);
    } else if (s.hatType === "fedora") {
      px(ctx, 24 + lean, headY - 4, 16, 10, "#6b482c");
      px(ctx, 24 + lean, headY + 3, 16, 3, s.accent);
      px(ctx, 18 + lean, headY + 5, 29, 4, "#543722");
    } else if (s.hatType === "captain") {
      px(ctx, 21 + lean, headY - 4, 21, 9, "#f0f4ff");
      px(ctx, 22 + lean, headY + 4, 22, 4, "#1c2838");
      px(ctx, 32 + lean, headY - 1, 4, 4, s.goldBright);
    } else if (s.hatType === "kakyoin") {
      px(ctx, 22 + lean, headY, 19, 10, s.hair);
      px(ctx, 25 + lean, headY - 2, 14, 4, s.hairLight);
      px(ctx, 36 + lean, headY + 9, 6, 6, s.hair);
      px(ctx, 22 + lean, headY + 8, 6, 11, s.hair);
    } else {
      px(ctx, 22 + lean, headY - 3, 19, 11, s.hair);
      px(ctx, 25 + lean, headY - 3, 12, 3, s.hairLight);
    }

    return applyOutline(canvas, OUTLINE);
  }

  // ================= HFTF ДРАМАТИЧНЫЕ ПОРТРЕТЫ 48x48 =================
  function renderDramaticPortrait(specKey) {
    const s = SPECS[specKey];
    const { canvas, ctx } = createSurface(48, 48);
    px(ctx, 0, 0, 48, 48, s.bgA);
    ctx.fillStyle = s.bgB;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(36, 0); ctx.lineTo(14, 48); ctx.lineTo(0, 48);
    ctx.closePath(); ctx.fill();
    px(ctx, 2, 4, 26, 2, "rgba(255,255,255,0.14)");
    px(ctx, 6, 12, 32, 1, "rgba(255,255,255,0.18)");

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
    } else {
      px(ctx, 4, 34, 40, 14, s.outfitMain);
      px(ctx, 4, 34, 10, 14, s.outfitLight);
      px(ctx, 16, 34, 16, 14, s.accentDark);
      px(ctx, 19, 34, 10, 14, s.accent);
      if (s.hasChain) {
        px(ctx, 11, 35, 5, 4, s.goldBright);
        px(ctx, 15, 38, 5, 4, s.gold);
      }
      if (s.scarf) px(ctx, 11, 33, 26, 6, s.scarf);
      px(ctx, 12, 13, 24, 22, s.skin);
      px(ctx, 12, 13, 10, 22, "#1c0e21");
      px(ctx, 14, 28, 22, 7, s.skinShade);
      px(ctx, 15, 20, 8, 5, "#1a0e1f");
      px(ctx, 17, 21, 5, 3, s.eyeWhite);
      px(ctx, 19, 21, 3, 3, s.eye);
      px(ctx, 26, 20, 9, 5, s.eyeWhite);
      px(ctx, 28, 20, 5, 5, s.eye);
      px(ctx, 29, 21, 2, 2, "#ffffff");
      px(ctx, 14, 18, 10, 2, "#140b18");
      px(ctx, 26, 18, 10, 2, "#140b18");
      px(ctx, 24, 25, 3, 3, s.skinShade);
      px(ctx, 20, 30, 10, 2, "#1c0d14");
      if (s.beard) px(ctx, 13, 28, 22, 9, "#e6dac6");
      if (s.hatType === "jotaro") {
        px(ctx, 8, 4, 30, 12, s.outfitMain);
        px(ctx, 7, 13, 33, 4, "#120c21");
        px(ctx, 20, 6, 7, 6, s.goldBright);
      } else if (s.hatType === "polnareff") {
        px(ctx, 10, 0, 28, 15, s.hair);
        px(ctx, 14, 0, 20, 6, s.hairLight);
      } else if (s.hatType === "dio") {
        px(ctx, 6, 2, 36, 13, s.hair);
        px(ctx, 10, 12, 28, 4, s.accent);
        px(ctx, 22, 12, 6, 5, "#69ff70");
        px(ctx, 17, 21, 5, 3, "#ffcf54");
      } else if (s.hatType === "turban") {
        px(ctx, 8, 3, 32, 12, s.gold);
        px(ctx, 9, 10, 30, 4, s.accent);
      } else if (s.hatType === "fedora") {
        px(ctx, 12, 2, 24, 10, "#6b482c");
        px(ctx, 4, 11, 40, 4, "#4a301e");
      } else if (s.hatType === "captain") {
        px(ctx, 9, 3, 30, 10, "#f0f4ff");
        px(ctx, 6, 11, 36, 4, "#1c2838");
      } else if (s.hatType === "kakyoin") {
        px(ctx, 9, 3, 30, 12, s.hair);
        px(ctx, 29, 13, 7, 13, s.hair);
        px(ctx, 10, 13, 6, 14, s.hair);
      } else {
        px(ctx, 9, 4, 30, 12, s.hair);
      }
    }
    ctx.strokeStyle = "#f5c74c";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 46, 46);
    return canvas;
  }

  // ================= КРУПНЫЕ СТЕНДЫ 64x96 =================
  function renderStandSprite(standId) {
    const { canvas, ctx } = createSurface(64, 96);

    if (standId === "star_platinum") {
      px(ctx, 15, 6, 30, 16, "#203047");
      px(ctx, 19, 3, 22, 8, "#3e587a");
      px(ctx, 22, 16, 19, 15, "#7cc4a3");
      px(ctx, 18, 22, 27, 4, "#f5c74c");
      px(ctx, 14, 30, 36, 33, "#74bfa1");
      px(ctx, 20, 32, 14, 28, "#a6e6c9");
      px(ctx, 11, 29, 12, 11, "#f5c74c");
      px(ctx, 41, 29, 12, 11, "#f5c74c");
      px(ctx, 16, 61, 13, 26, "#5a9c85");
      px(ctx, 35, 61, 13, 26, "#5a9c85");
      px(ctx, 19, 68, 7, 7, "#d64545");
      px(ctx, 38, 68, 7, 7, "#d64545");
      px(ctx, 44, 38, 16, 11, "#74bfa1");
      px(ctx, 51, 36, 10, 14, "#f5c74c");
      px(ctx, 24, 20, 7, 4, "#ffffff");
      px(ctx, 33, 20, 7, 4, "#ffffff");
    } else if (standId === "hermit_purple") {
      ctx.strokeStyle = "#c952eb";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(12, 84); ctx.bezierCurveTo(6, 52, 58, 48, 46, 12);
      ctx.moveTo(22, 78); ctx.bezierCurveTo(54, 62, 10, 28, 54, 36);
      ctx.stroke();
      for (let i = 0; i < 10; i++) px(ctx, 14 + (i * 9) % 36, 18 + (i * 13) % 58, 5, 5, "#ffe878");
    } else if (standId === "magicians_red") {
      px(ctx, 21, 8, 22, 20, "#d93624");
      px(ctx, 38, 16, 14, 9, "#f7ca3e");
      px(ctx, 15, 26, 33, 36, "#bf2b21");
      px(ctx, 21, 29, 19, 28, "#f05829");
      drawEllipsePx(ctx, 32, 66, 20, 20, "#ff7722");
      drawEllipsePx(ctx, 32, 68, 13, 14, "#ffe066");
      px(ctx, 44, 32, 16, 11, "#ff992e");
      px(ctx, 34, 14, 6, 4, "#fff3a6");
    } else if (standId === "hierophant_green") {
      drawEllipsePx(ctx, 32, 21, 13, 13, "#2ebd6d");
      px(ctx, 22, 19, 20, 4, "#e8fff0");
      px(ctx, 18, 33, 28, 33, "#279958");
      px(ctx, 24, 35, 16, 28, "#4bf095");
      px(ctx, 18, 42, 28, 3, "#e8fff0");
      px(ctx, 18, 54, 28, 3, "#e8fff0");
      px(ctx, 42, 39, 16, 9, "#4bf095");
      px(ctx, 52, 36, 8, 9, "#96ffcb");
      px(ctx, 20, 66, 10, 22, "#208049");
      px(ctx, 34, 66, 10, 22, "#208049");
    } else if (standId === "silver_chariot") {
      px(ctx, 24, 7, 16, 20, "#dce7f7");
      px(ctx, 25, 3, 14, 6, "#ffffff");
      px(ctx, 29, 15, 11, 4, "#365080");
      px(ctx, 18, 28, 28, 33, "#bccbe0");
      px(ctx, 23, 30, 18, 26, "#edf4ff");
      px(ctx, 20, 61, 9, 27, "#9eb0c9");
      px(ctx, 35, 61, 9, 27, "#9eb0c9");
      px(ctx, 40, 39, 23, 3, "#ffffff");
      px(ctx, 40, 35, 4, 11, "#f5c74c");
    } else if (standId === "the_fool") {
      drawEllipsePx(ctx, 32, 54, 21, 22, "#e0b15e");
      drawEllipsePx(ctx, 32, 38, 17, 15, "#f7d58b");
      px(ctx, 12, 16, 14, 18, "#fff2cf");
      px(ctx, 38, 16, 14, 18, "#fff2cf");
      px(ctx, 25, 32, 6, 6, "#241914");
      px(ctx, 37, 32, 6, 6, "#241914");
      px(ctx, 15, 72, 11, 16, "#9e6b2e");
      px(ctx, 38, 72, 11, 16, "#9e6b2e");
    } else if (standId === "the_world") {
      px(ctx, 14, 20, 9, 22, "#cfd9e6");
      px(ctx, 21, 7, 22, 20, "#f5be2a");
      px(ctx, 24, 7, 16, 6, "#ffec80");
      px(ctx, 29, 16, 11, 5, "#e63535");
      px(ctx, 16, 28, 32, 35, "#e8ad1e");
      px(ctx, 21, 30, 20, 26, "#ffda54");
      px(ctx, 23, 54, 19, 7, "#46a84c");
      px(ctx, 18, 61, 12, 27, "#d49b17");
      px(ctx, 34, 61, 12, 27, "#d49b17");
      px(ctx, 21, 69, 7, 7, "#46a84c");
      px(ctx, 36, 69, 7, 7, "#46a84c");
      px(ctx, 42, 36, 16, 11, "#ffda54");
      px(ctx, 51, 34, 9, 14, "#46a84c");
    } else if (standId === "dark_blue_moon") {
      drawEllipsePx(ctx, 32, 22, 14, 14, "#2472ad");
      px(ctx, 24, 6, 16, 10, "#5ed4ff");
      px(ctx, 17, 34, 30, 32, "#1c558a");
      px(ctx, 23, 36, 18, 26, "#42a8e8");
      px(ctx, 42, 38, 17, 10, "#6be6ff");
      px(ctx, 20, 66, 10, 22, "#184673");
      px(ctx, 34, 66, 10, 22, "#184673");
    } else if (standId === "strength_ship") {
      drawEllipsePx(ctx, 32, 48, 22, 26, "#667487");
      px(ctx, 14, 34, 36, 10, "#91a3ba");
      px(ctx, 24, 48, 16, 8, "#d95738");
      px(ctx, 46, 38, 14, 12, "#bcc9d9");
    } else if (standId === "ebony_devil") {
      px(ctx, 18, 12, 28, 20, "#61256b");
      px(ctx, 24, 18, 6, 5, "#ff4763");
      px(ctx, 35, 18, 6, 5, "#ff4763");
      px(ctx, 17, 32, 30, 30, "#47194f");
      px(ctx, 42, 38, 17, 7, "#d9e3f0");
      px(ctx, 20, 62, 10, 24, "#36113d");
      px(ctx, 34, 62, 10, 24, "#36113d");
    } else if (standId === "yellow_temperance") {
      drawEllipsePx(ctx, 32, 48, 22, 30, "#f2c629");
      drawEllipsePx(ctx, 32, 36, 15, 16, "#ffea70");
      px(ctx, 16, 56, 32, 14, "#ff9929");
      px(ctx, 24, 28, 6, 6, "#543412");
      px(ctx, 35, 28, 6, 6, "#543412");
    } else {
      drawEllipsePx(ctx, 32, 46, 18, 22, "#362028");
      px(ctx, 10, 24, 20, 14, "rgba(255,90,54,0.58)");
      px(ctx, 39, 36, 16, 7, "#ff5a36");
      px(ctx, 32, 30, 8, 6, "#ffe673");
    }

    return applyOutline(canvas, OUTLINE);
  }

  function renderStandPortrait(standId, standRight) {
    const { canvas, ctx } = createSurface(48, 48);
    px(ctx, 0, 0, 48, 48, "#160d24");
    ctx.drawImage(standRight, -4, -4, 56, 76);
    ctx.strokeStyle = "#b98cff";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 46, 46);
    return canvas;
  }

  function buildAllStands() {
    if (cachedStands) return cachedStands;
    const ids = [
      "star_platinum", "hermit_purple", "magicians_red", "hierophant_green",
      "silver_chariot", "the_fool", "the_world", "tower_of_gray",
      "dark_blue_moon", "strength_ship", "ebony_devil", "yellow_temperance",
    ];
    const stands = {};
    for (const id of ids) {
      const right = renderStandSprite(id);
      stands[id] = {
        right,
        left: mirrorCanvas(right),
        portrait: renderStandPortrait(id, right),
      };
    }
    cachedStands = stands;
    return cachedStands;
  }

  function buildAllCharacters() {
    const stands = buildAllStands();
    const cache = {};
    for (const key of Object.keys(SPECS)) {
      const rightFrames = [0, 1, 2].map((f) => renderWorldFrame(key, "right", f));
      const battleRight = [0, 1, 2, 3].map((f) => renderBattleFighter(key, f));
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
    getStands: buildAllStands,
  };
})();
