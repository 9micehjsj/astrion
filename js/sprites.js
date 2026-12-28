import { COSTUMES } from "./config.js";

const INK = "#0c0503";

function mkCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}

function px(ctx, x, y, col) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
}

function rect(ctx, x, y, w, h, col) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function addInkOutline(canvas, outlineCol = INK) {
  const w = canvas.width, h = canvas.height;
  const ctx = canvas.getContext("2d");
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const out = mkCanvas(w, h);
  const octx = out.getContext("2d");
  octx.drawImage(canvas, 0, 0);
  octx.fillStyle = outlineCol;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 20;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (solid(x, y)) continue;
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) {
        octx.fillRect(x, y, 1, 1);
      }
    }
  }
  return out;
}

function flipCanvas(src) {
  const c = mkCanvas(src.width, src.height);
  const x = c.getContext("2d");
  x.translate(src.width, 0);
  x.scale(-1, 1);
  x.drawImage(src, 0, 0);
  return c;
}

/* ---------- DETAILED CHARACTER COMPOSER ---------- */
function drawTopDownChar(pal, arch, dir, step, pose) {
  const c = mkCanvas(28, 36);
  const x = c.getContext("2d");
  const skin = arch === "avdol" ? "#a66c46" : "#f2c49b";
  const skinSh = arch === "avdol" ? "#7a4a2d" : "#c79169";
  const bob = step === 1 ? -1 : 0;
  const legL = step === 1 ? -1 : (step === 2 ? 1 : 0);
  const legR = step === 1 ? 1 : (step === 2 ? -1 : 0);

  // Boots & Pants
  rect(x, 9, 25 + legL, 4, 8, pal.B);
  rect(x, 15, 25 + legR, 4, 8, pal.B);
  px(x, 10, 31 + legL, pal.A); px(x, 16, 31 + legR, pal.A);

  // Long JoJo Coat / Jacket
  rect(x, 7, 15 + bob, 14, 14, pal.C);
  rect(x, 8, 16 + bob, 3, 12, pal.c);
  rect(x, 17, 16 + bob, 3, 12, pal.c);
  if (dir === "down" || dir === "side") {
    rect(x, 12, 16 + bob, 4, 7, pal.W); // Inner shirt
    rect(x, 11, 15 + bob, 2, 2, pal.A); // Gold chain / collar pin
    px(x, 13, 17 + bob, pal.A);
    if (arch === "jotaro") { px(x, 15, 16 + bob, pal.A); px(x, 16, 17 + bob, pal.A); } // Signature chain
  }
  // Belt
  rect(x, 8, 22 + bob, 12, 2, pal.T || "#26150d");
  rect(x, 13, 22 + bob, 2, 2, pal.A);

  // Arms
  if (pose) {
    rect(x, 3, 11, 4, 6, pal.C); rect(x, 4, 9, 3, 3, skin); // Pointing pose!
    rect(x, 20, 17, 4, 7, pal.C); rect(x, 21, 23, 3, 3, skin);
  } else {
    const sw = step === 1 ? 1 : (step === 2 ? -1 : 0);
    rect(x, 5, 15 + bob + sw, 3, 8, pal.C); rect(x, 5, 22 + bob + sw, 3, 2, skin);
    rect(x, 20, 15 + bob - sw, 3, 8, pal.C); rect(x, 20, 22 + bob - sw, 3, 2, skin);
  }

  // Head & Face
  rect(x, 9, 5 + bob, 10, 10, dir === "up" ? pal.H : skin);
  if (dir !== "up") {
    rect(x, 9, 13 + bob, 10, 2, skinSh); // Jaw shadow
    if (dir === "down") {
      px(x, 11, 10 + bob, "#fff"); px(x, 12, 10 + bob, "#1b2838");
      px(x, 16, 10 + bob, "#1b2838"); px(x, 17, 10 + bob, "#fff");
      if (arch === "joseph") { rect(x, 11, 13 + bob, 6, 2, pal.H); } // Beard
    } else {
      px(x, 16, 10 + bob, "#fff"); px(x, 17, 10 + bob, "#1b2838");
      if (arch === "joseph") { rect(x, 14, 13 + bob, 4, 2, pal.H); }
    }
  }

  // Iconic Hair / Hat silhouettes
  if (arch === "jotaro") {
    rect(x, 8, 2 + bob, 12, 6, pal.H);
    rect(x, 9, 3 + bob, 10, 2, pal.h);
    rect(x, 10, 6 + bob, 9, 2, pal.c); // Cap visor
    px(x, 12, 4 + bob, pal.A); px(x, 15, 4 + bob, pal.A); // Gold badges
    if (dir === "up") { rect(x, 8, 6 + bob, 12, 8, pal.H); px(x, 9, 13 + bob, pal.h); }
  } else if (arch === "joseph") {
    rect(x, 7, 4 + bob, 14, 2, pal.H); // Fedora brim
    rect(x, 9, 1 + bob, 10, 4, pal.H);
    rect(x, 9, 4 + bob, 10, 1, pal.A); // Hat band
    rect(x, 10, 14 + bob, 8, 2, pal.A); // Aviator scarf
  } else if (arch === "avdol") {
    rect(x, 9, 2 + bob, 10, 5, "#f7e6c4"); // Headband wrap
    rect(x, 11, 1 + bob, 6, 3, "#e87a24");
    px(x, 10, 10 + bob, "#f5b942"); px(x, 17, 10 + bob, "#f5b942"); // Gold earrings
  } else if (arch === "kakyoin") {
    rect(x, 8, 3 + bob, 12, 5, pal.H);
    rect(x, 15, 5 + bob, 3, 6, pal.H); // Signature front hair curl!
    px(x, 16, 10 + bob, pal.h);
  } else {
    rect(x, 8, 3 + bob, 12, 5, pal.H);
    rect(x, 9, 3 + bob, 10, 2, pal.h);
  }
  return addInkOutline(c);
}

function drawFighterSprite(pal, arch, pose) {
  const c = mkCanvas(44, 54);
  const x = c.getContext("2d");
  const skin = arch === "avdol" ? "#a66c46" : "#f2c49b";
  const skinSh = arch === "avdol" ? "#7a4a2d" : "#c79169";

  if (pose === "ko") {
    rect(x, 6, 40, 28, 8, pal.C);
    rect(x, 4, 42, 6, 6, pal.B);
    rect(x, 32, 38, 9, 9, skin);
    rect(x, 33, 36, 9, 5, pal.H);
    return addInkOutline(c);
  }

  const crouchY = pose === "crouch" ? 8 : 0;
  const lean = pose === "heavy" ? 4 : (pose === "hit" ? -3 : (pose === "light" ? 2 : 0));
  const breath = pose === "idle2" ? 1 : 0;

  // Back & Front Legs
  const stride = (pose === "walk1" || pose === "heavy") ? 4 : (pose === "walk2" ? -3 : 0);
  rect(x, 14 - stride + lean, 34 + crouchY, 5, 16 - crouchY, pal.B); // Back leg
  rect(x, 13 - stride + lean, 46, 7, 4, pal.c); // Back boot
  rect(x, 22 + stride + lean, 34 + crouchY, 6, 16 - crouchY, pal.B); // Front leg
  rect(x, 22 + stride + lean, 46, 8, 4, pal.c); // Front boot
  px(x, 27 + stride + lean, 47, pal.A);

  // Flowing Coat Tails
  const tailSway = (pose === "heavy" || pose === "walk1") ? -3 : (pose === "idle2" ? -1 : 0);
  rect(x, 11 + lean + tailSway, 27 + crouchY, 17, 13 - crouchY/2, pal.c);
  rect(x, 13 + lean, 24 + crouchY, 14, 12 - crouchY/2, pal.C);

  // Torso, Collar, Shirt, Gold Chain
  rect(x, 14 + lean, 16 + crouchY + breath, 15, 16, pal.C);
  rect(x, 15 + lean, 16 + crouchY + breath, 3, 14, pal.c);
  rect(x, 22 + lean, 17 + crouchY + breath, 5, 10, pal.W);
  rect(x, 14 + lean, 30 + crouchY + breath, 15, 3, pal.T || "#22120b"); // Belt
  rect(x, 23 + lean, 30 + crouchY + breath, 3, 3, pal.A);
  if (arch === "jotaro") {
    px(x, 22 + lean, 18 + crouchY + breath, pal.A);
    px(x, 24 + lean, 19 + crouchY + breath, pal.A);
    px(x, 26 + lean, 18 + crouchY + breath, pal.A);
  }
  if (arch === "joseph") {
    rect(x, 18 + lean, 15 + crouchY + breath, 11, 3, pal.A); // Scarf
  }

  // Head & Expression
  const hx = 17 + lean, hy = 5 + crouchY + breath;
  rect(x, hx, hy + 2, 11, 11, skin);
  rect(x, hx, hy + 10, 10, 3, skinSh);
  px(x, hx + 7, hy + 6, "#fff"); px(x, hx + 8, hy + 6, "#141e2e"); // Intense gaze
  px(x, hx + 6, hy + 5, "#140c08"); px(x, hx + 8, hy + 5, "#140c08"); // Sharp brow

  if (arch === "jotaro") {
    rect(x, hx - 2, hy - 1, 13, 6, pal.H);
    rect(x, hx + 5, hy + 4, 8, 2, pal.c); // Cap brim
    rect(x, hx - 3, hy + 3, 4, 7, pal.H); // Hair merging with cap
    px(x, hx + 3, hy + 1, pal.A); px(x, hx + 7, hy + 1, pal.A);
  } else if (arch === "joseph") {
    rect(x, hx - 2, hy + 2, 15, 2, pal.H); // Fedora brim
    rect(x, hx, hy - 2, 11, 4, pal.H);
    rect(x, hx, hy + 1, 11, 1, pal.A);
    rect(x, hx + 6, hy + 9, 5, 4, pal.H); // Beard
  } else if (arch === "avdol") {
    rect(x, hx - 1, hy - 1, 13, 5, "#f7e6c4");
    rect(x, hx + 2, hy - 2, 7, 3, "#e87a24");
    px(x, hx + 2, hy + 9, "#f5b942");
  } else if (arch === "kakyoin") {
    rect(x, hx - 2, hy, 13, 5, pal.H);
    rect(x, hx + 9, hy + 3, 3, 8, pal.H); // Kakyoin curl
    px(x, hx + 10, hy + 5, pal.h);
  } else {
    rect(x, hx - 1, hy, 12, 5, pal.H);
  }

  // Arms by Pose
  if (pose === "light") {
    rect(x, 25 + lean, 18 + crouchY, 13, 4, pal.C);
    rect(x, 38 + lean, 17 + crouchY, 5, 5, skin);
    rect(x, 14 + lean, 21 + crouchY, 6, 7, pal.c);
  } else if (pose === "heavy") {
    rect(x, 24 + lean, 16 + crouchY, 15, 5, pal.C);
    rect(x, 38 + lean, 15 + crouchY, 6, 6, skin);
    rect(x, 36 + lean, 16 + crouchY, 2, 4, pal.A);
  } else if (pose === "block") {
    rect(x, 24 + lean, 13 + crouchY, 5, 13, pal.C);
    rect(x, 23 + lean, 12 + crouchY, 5, 5, skin);
    rect(x, 27 + lean, 16 + crouchY, 4, 11, pal.c);
  } else {
    const sw = pose === "walk1" ? -2 : (pose === "walk2" ? 2 : 0);
    rect(x, 14 + lean + sw, 18 + crouchY + breath, 5, 11, pal.C);
    rect(x, 14 + lean + sw, 28 + crouchY + breath, 4, 4, skin);
    rect(x, 24 + lean - sw, 18 + crouchY + breath, 5, 10, pal.c);
    rect(x, 25 + lean - sw, 27 + crouchY + breath, 4, 4, skin);
  }
  return addInkOutline(c);
}

function drawStandSprite(kind, punch) {
  const c = mkCanvas(46, 56);
  const x = c.getContext("2d");
  const pals = {
    star_platinum: { body:"#2e578a", hi:"#5f94cc", sh:"#1b3354", armor:"#f5b942", hair:"#182742", eye:"#fff4b8", cloth:"#e87a24" },
    magicians_red: { body:"#bf3622", hi:"#f07a24", sh:"#751b0e", armor:"#f5b942", hair:"#f5b942", eye:"#fff4b8", cloth:"#f7e6c4" },
    hierophant_green: { body:"#2d8546", hi:"#6ecc64", sh:"#184f28", armor:"#f5b942", hair:"#163b21", eye:"#f5b942", cloth:"#e6f2c4" },
  };
  const p = pals[kind] || pals.star_platinum;

  // Muscular Legs & Waist Loincloth
  rect(x, 14, 34, 6, 17, p.sh); rect(x, 24, 34, 6, 16, p.body);
  rect(x, 16, 29, 12, 10, p.cloth); rect(x, 17, 29, 10, 2, p.armor);

  // Broad Muscular Torso & Pauldrons
  rect(x, 13, 15, 18, 15, p.body);
  rect(x, 15, 17, 5, 5, p.hi); rect(x, 23, 17, 6, 5, p.hi); // Pecs
  rect(x, 18, 23, 8, 6, p.sh); // Abs
  rect(x, 10, 14, 6, 5, p.armor); rect(x, 28, 14, 6, 5, p.armor); // Gold Pauldrons

  // Head
  rect(x, 17, 5, 10, 10, p.body);
  if (kind === "star_platinum") {
    rect(x, 14, 2, 13, 5, p.hair); rect(x, 12, 4, 5, 7, p.hair); // Long spiky hair
    rect(x, 17, 6, 10, 2, p.armor); // Headband
    px(x, 21, 5, p.eye);
    px(x, 24, 9, p.eye); px(x, 25, 9, p.eye);
  } else if (kind === "magicians_red") {
    rect(x, 15, 2, 10, 5, p.armor); // Flame crest
    rect(x, 25, 8, 7, 4, p.armor); // Hawk beak!
    px(x, 23, 8, p.eye); px(x, 24, 8, p.eye);
  } else {
    rect(x, 17, 4, 10, 6, p.hair);
    rect(x, 20, 8, 7, 3, p.sh); // Visor
    px(x, 22, 9, p.eye); px(x, 25, 9, p.eye);
  }

  // Arms / Gauntlets
  if (punch) {
    rect(x, 26, 16, 14, 5, p.body);
    rect(x, 38, 15, 7, 7, p.armor);
    rect(x, 40, 16, 4, 5, p.hi);
    rect(x, 11, 19, 5, 10, p.sh);
  } else {
    rect(x, 11, 18, 5, 12, p.sh); rect(x, 11, 26, 5, 4, p.armor);
    rect(x, 27, 18, 5, 12, p.body); rect(x, 27, 26, 5, 4, p.armor);
  }
  return addInkOutline(c);
}

export const SpriteEngine = {
  costumes: {}, actors: {}, stands: {}, tiles: {}, props: {},

  init() {
    COSTUMES.forEach(c => {
      const ft = {
        idle: drawFighterSprite(c.pal, "jotaro", "idle"),
        idle2: drawFighterSprite(c.pal, "jotaro", "idle2"),
        walk1: drawFighterSprite(c.pal, "jotaro", "walk1"),
        walk2: drawFighterSprite(c.pal, "jotaro", "walk2"),
        crouch: drawFighterSprite(c.pal, "jotaro", "crouch"),
        light: drawFighterSprite(c.pal, "jotaro", "light"),
        heavy: drawFighterSprite(c.pal, "jotaro", "heavy"),
        block: drawFighterSprite(c.pal, "jotaro", "block"),
        hit: drawFighterSprite(c.pal, "jotaro", "hit"),
        ko: drawFighterSprite(c.pal, "jotaro", "ko"),
      };
      for (const k of Object.keys(ft)) ft[k + "L"] = flipCanvas(ft[k]);

      const rightFrames = [0, 1, 2].map(s => drawTopDownChar(c.pal, "jotaro", "side", s, false));
      this.costumes[c.id] = {
        td: {
          down: [0, 1, 2].map(s => drawTopDownChar(c.pal, "jotaro", "down", s, false)),
          up: [0, 1, 2].map(s => drawTopDownChar(c.pal, "jotaro", "up", s, false)),
          right: rightFrames,
          left: rightFrames.map(flipCanvas),
          pose: drawTopDownChar(c.pal, "jotaro", "down", 0, true),
        },
        ft,
      };
    });

    const npcDefs = {
      joseph: { arch: "joseph", pal: { C:"#8f6842", c:"#5e4227", H:"#9e9484", h:"#e8dec8", A:"#e87a24", W:"#69381d", B:"#2b180e", T:"#361e11" } },
      avdol: { arch: "avdol", pal: { C:"#b83825", c:"#781f13", H:"#f7e6c4", h:"#f5b942", A:"#f5b942", W:"#f7e6c4", B:"#3a1c10", T:"#471e12" } },
      kakyoin: { arch: "kakyoin", pal: { C:"#2e593d", c:"#1b3825", H:"#c9452c", h:"#f07a48", A:"#f5b942", W:"#f7e6c4", B:"#14241a", T:"#1a3322" } },
      trainer: { arch: "trainer", pal: { C:"#c94b24", c:"#802912", H:"#241510", h:"#4d3126", A:"#f5b942", W:"#f7e6c4", B:"#24140d", T:"#3a1b10" } },
    };
    for (const [k, def] of Object.entries(npcDefs)) {
      const ft = {
        idle: drawFighterSprite(def.pal, def.arch, "idle"),
        idle2: drawFighterSprite(def.pal, def.arch, "idle2"),
        walk1: drawFighterSprite(def.pal, def.arch, "walk1"),
        walk2: drawFighterSprite(def.pal, def.arch, "walk2"),
        crouch: drawFighterSprite(def.pal, def.arch, "crouch"),
        light: drawFighterSprite(def.pal, def.arch, "light"),
        heavy: drawFighterSprite(def.pal, def.arch, "heavy"),
        block: drawFighterSprite(def.pal, def.arch, "block"),
        hit: drawFighterSprite(def.pal, def.arch, "hit"),
        ko: drawFighterSprite(def.pal, def.arch, "ko"),
      };
      for (const f of Object.keys(ft)) ft[f + "L"] = flipCanvas(ft[f]);
      this.actors[k] = {
        td: drawTopDownChar(def.pal, def.arch, "down", 0, false),
        ft,
      };
    }

    ["star_platinum", "magicians_red", "hierophant_green"].forEach(st => {
      const iR = drawStandSprite(st, false), pR = drawStandSprite(st, true);
      this.stands[st] = { idleR: iR, idleL: flipCanvas(iR), punchR: pR, punchL: flipCanvas(pR) };
    });

    this.bakeTiles();
    this.bakeProps();
  },

  bakeTiles() {
    const mk = fn => { const c = mkCanvas(16, 16); fn(c.getContext("2d")); return c; };
    this.tiles.lobbyFloor = mk(x => {
      rect(x,0,0,16,16,"#572e17"); rect(x,0,0,8,8,"#6e3b1f"); rect(x,8,8,8,8,"#6e3b1f");
      rect(x,0,7,16,1,"#3d1e0d"); rect(x,7,0,1,16,"#3d1e0d");
      px(x,1,1,"#96552c"); px(x,9,9,"#96552c"); px(x,2,2,"#824621"); px(x,10,10,"#824621");
    });
    this.tiles.roomFloor = mk(x => {
      rect(x,0,0,16,16,"#4f2914"); rect(x,0,1,16,6,"#63341b"); rect(x,0,9,16,6,"#592e17");
      rect(x,0,7,16,1,"#33180a"); rect(x,0,15,16,1,"#33180a");
      rect(x,5,0,1,8,"#3d1e0e"); rect(x,12,8,1,8,"#3d1e0e"); px(x,2,3,"#784122");
    });
    this.tiles.stoneFloor = mk(x => {
      rect(x,0,0,16,16,"#6b422a"); rect(x,1,1,6,6,"#805136"); rect(x,9,1,6,6,"#784b31");
      rect(x,1,9,14,6,"#7d4f34"); rect(x,0,0,16,1,"#422414"); rect(x,0,8,16,1,"#422414"); rect(x,8,0,1,8,"#422414");
      px(x,2,2,"#996647"); px(x,10,10,"#996647");
    });
    this.tiles.cellFloor = mk(x => {
      rect(x,0,0,16,16,"#382c26"); rect(x,1,1,14,14,"#473830");
      rect(x,0,0,16,1,"#211814"); rect(x,0,0,1,16,"#211814");
      px(x,3,3,"#59483e"); px(x,11,11,"#2e231e");
    });
    this.tiles.dojoFloor = mk(x => {
      rect(x,0,0,16,16,"#ab7a41"); rect(x,1,1,14,14,"#c28e50");
      for (let i=2;i<14;i+=2) rect(x,1,i,14,1,"#b58246");
      rect(x,0,0,16,1,"#572e16"); rect(x,0,15,16,1,"#572e16");
    });
    this.tiles.wall = mk(x => {
      rect(x,0,0,16,16,"#29150b"); rect(x,1,1,14,5,"#4a2615"); rect(x,1,8,6,5,"#422213"); rect(x,9,8,6,5,"#4a2615");
      rect(x,0,13,16,1,"#c76b1e"); rect(x,0,14,16,2,"#783918");
    });
  },

  bakeProps() {
    const mkP = (w, h, fn) => { const c = mkCanvas(w, h); fn(c.getContext("2d")); return addInkOutline(c); };

    this.props.sofa = mkP(34, 20, x => {
      rect(x,1,3,32,16,"#7a2216"); rect(x,3,1,28,5,"#a83222"); // Tufted back
      rect(x,4,7,26,10,"#bd3f2b"); rect(x,1,5,4,13,"#962b1c"); rect(x,29,5,4,13,"#962b1c"); // Rolled arms
      px(x,11,3,"#f5b942"); px(x,22,3,"#f5b942"); rect(x,16,8,2,8,"#7a2216"); // Cushion seam
      rect(x,5,17,24,2,"#42110b");
    });

    this.props.table = mkP(22, 16, x => {
      rect(x,1,1,20,10,"#783e1f"); rect(x,2,2,18,8,"#914e28");
      rect(x,3,11,2,4,"#4f2712"); rect(x,17,11,2,4,"#4f2712");
      rect(x,5,3,5,4,"#f7e6c4"); px(x,7,2,"#f5b942"); // Porcelain teapot
      rect(x,13,5,4,3,"#f5b942"); px(x,14,4,"#fff4b8"); // Brass candle
    });

    this.props.plant = mkP(16, 18, x => {
      rect(x,5,11,6,6,"#9c4a22"); rect(x,4,10,8,2,"#c26532");
      rect(x,2,5,5,5,"#3b7826"); rect(x,9,5,5,5,"#3b7826");
      rect(x,4,2,8,7,"#559e36"); rect(x,6,1,4,4,"#7bc452");
    });

    this.props.bed = mkP(34, 44, x => {
      rect(x,2,1,30,6,"#4d2713"); rect(x,4,2,26,3,"#783e1f"); // Carved headboard
      rect(x,2,7,30,36,"#361b0d");
      rect(x,5,8,24,9,"#f7e6c4"); rect(x,6,9,22,6,"#fff4e0"); // Plump pillow
      rect(x,4,18,26,23,"#d96a1c"); rect(x,4,18,26,4,"#f5b942"); // Folded blanket trim
      rect(x,6,24,22,15,"#bd441c"); rect(x,10,27,14,2,"#e87a24");
    });

    this.props.wardrobe = mkP(34, 28, x => {
      rect(x,1,1,32,26,"#4a2513"); rect(x,3,3,13,22,"#69381d"); rect(x,18,3,13,22,"#69381d");
      rect(x,5,5,9,14,"#82a6b8"); px(x,6,6,"#d4eef7"); px(x,7,7,"#d4eef7"); // Mirror glint!
      rect(x,14,14,2,4,"#f5b942"); rect(x,18,14,2,4,"#f5b942"); // Brass handles
    });

    this.props.desk = mkP(34, 20, x => {
      rect(x,1,2,32,14,"#69381d"); rect(x,2,3,30,10,"#854927");
      rect(x,10,4,12,8,"#f7e6c4"); rect(x,15,4,2,8,"#cf3d2e"); // Open Fate Journal
      rect(x,25,3,4,5,"#f5b942"); rect(x,26,2,2,2,"#fff4b8"); // Brass desk lamp
    });

    this.props.brazier = mkP(16, 18, x => {
      rect(x,3,8,10,8,"#3d2417"); rect(x,2,7,12,3,"#6e3e24");
      rect(x,4,4,8,4,"#e87a24"); rect(x,6,2,4,4,"#f5b942");
    });

    this.props.bars = mkP(32, 22, x => {
      rect(x,0,2,32,3,"#3d332e"); rect(x,0,17,32,3,"#3d332e");
      for (let i = 3; i < 31; i += 5) { rect(x,i,0,2,22,"#635750"); px(x,i,3,"#998a82"); }
    });

    this.props.chestClosed = mkP(18, 16, x => {
      rect(x,1,3,16,12,"#8a3e17"); rect(x,1,6,16,2,"#f5b942");
      rect(x,4,3,2,12,"#c76b1e"); rect(x,12,3,2,12,"#c76b1e");
      rect(x,7,6,4,4,"#f5b942");
    });

    this.props.chestOpen = mkP(18, 16, x => {
      rect(x,1,6,16,9,"#54250d"); rect(x,2,2,14,4,"#361607");
      rect(x,1,8,16,2,"#f5b942");
    });
  }
};