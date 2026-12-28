import { COSTUMES } from "./config.js";

export const SpriteEngine = {
  costumes: {}, actors: {}, stands: {}, tiles: {},

  makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    return c;
  },

  bakeMatrix(rows, pal, flipX = false) {
    const h = rows.length, w = rows[0].length;
    const c = this.makeCanvas(w, h), ctx = c.getContext("2d");
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === "." || !pal[ch]) continue;
        ctx.fillStyle = pal[ch];
        ctx.fillRect(flipX ? w - 1 - x : x, y, 1, 1);
      }
    }
    return c;
  },

  TD_BASE_DOWN: [
    "....KKKKKKKK....","...KHHHHHHHHK...","..KHHhHHHHHhHK..","..KHHHHHHHHHHK..","..KKKKKKKKKKKK..",
    "..KSSESSSSESKK..","..KSSSSSSSSSSK..","...KSSsWWsSSK...","..KKCCCCCCCCKK..",".KCCCAWCCWACCK..",
    ".KCCCCACCCACCK..",".KSCCCCCCCCCCSK.",".KKCCCCAACCCCKK.","..KCCCCCCCCCCK..","..KCCcCCCCcCCK..",
    "..KCCCcKKcCCCK..","..KBBK....KBBK..","..KBBK....KBBK..","..KKKK....KKKK.."
  ],
  TD_WALK1_DOWN: [
    "....KKKKKKKK....","...KHHHHHHHHK...","..KHHhHHHHHhHK..","..KHHHHHHHHHHK..","..KKKKKKKKKKKK..",
    "..KSSESSSSESKK..","..KSSSSSSSSSSK..","...KSSsWWsSSK...","..KKCCCCCCCCKK..",".KCCCAWCCWACCK..",
    ".KSCCCACCCACCK..",".KKCCCCCCCCCCSK.","..KCCCCAACCCCKK.","..KCCCCCCCCCCK..","..KCCcCCCCcCCK..",
    "..KBBKcKKcCCCK..","..KKKK....KBBK..","..........KKKK..","................"
  ],
  TD_WALK2_DOWN: [
    "....KKKKKKKK....","...KHHHHHHHHK...","..KHHhHHHHHhHK..","..KHHHHHHHHHHK..","..KKKKKKKKKKKK..",
    "..KSSESSSSESKK..","..KSSSSSSSSSSK..","...KSSsWWsSSK...","..KKCCCCCCCCKK..",".KCCCAWCCWACCK..",
    ".KCCCCACCCACCSK.",".KSCCCCCCCCCCKK.",".KKCCCCAACCCCK..","..KCCCCCCCCCCK..","..KCCcCCCCcCCK..",
    "..KCCCcKKcKBBK..","..KBBK....KKKK..","..KKKK..........","................"
  ],
  TD_BASE_UP: [
    "....KKKKKKKK....","...KHHHHHHHHK...","..KHHHHHHHHHHK..","..KHHhHHHHhHHK..","..KHHHHHHHHHHK..",
    "..KKKKKKKKKKKK..","...KHHCCCCcHK...","..KKCCCCCCCCKK..",".KCCCCCCCCCCCCK.",".KCCcCCCCCCcCCK.",
    ".KSCCCCCCCCCCSK.",".KKCCCCCCCCCCKK.","..KCCcCCCCcCCK..","..KCCCCCCCCCCK..","..KCCCcKKcCCCK..",
    "..KBBK....KBBK..","..KBBK....KBBK..","..KKKK....KKKK..","................"
  ],
  TD_BASE_SIDE: [
    "....KKKKKKKK....","...KHHHHHHHHK...","..KHHhHHHHHhHK..","..KKKKKKKKKKKKK.","...KSSSESSSSK...",
    "...KSSSSSSsSK...","....KSSWWSSK....","...KKCCCCCCKK...","..KCCCAWCCCCK...","..KCCCCACCCCcK..",
    "..KCCSCCCCCCCK..","..KCKCCCCCCCCK..","...KCCCCCCCCK...","...KCCcCCcCCK...","...KBBK..KBBK...",
    "...KBBK..KBBK...","...KKKK..KKKK...","................","................"
  ],
  TD_POSE: [
    "....KKKKKKKK....","...KHHHHHHHHK...","..KHHhHHHHHhHK..","..KKKKKKKKKKKK..","..KSSESSSSESKK..",
    ".KKSSSSSSSSSSK..","KSSKSSsWWsSSK...","KK.KCCCCCCCCKK..","...KCCCAWCCWACK.","...KCCCCACCCACSK",
    "...KCCCCCCCCCKK.","...KCCCAACCCCK..","...KCCCCCCCCCK..","..KCCCcKKcCCCK..","..KBBK....KBBK..",
    "..KBBK....KBBK..","..KKKK....KKKK..","................","................"
  ],
  FT_IDLE: [
    "......KKKKKKKK........",".....KHHHHHHHHK.......","....KHHhHHHHHhHK......","....KKKKKKKKKKKKK.....",
    ".....KSSSSESSSSK......",".....KSSSSSSsSSK......","......KSSWWSSSK.......","....KKCCCCCCCCKK......",
    "...KCCCAWCCCCcCCK.....","..KSCCCAACCCCCCCSK....","..KKCCCCCCCCCCCCKK....","...KCCCCCAACCCCCK.....",
    "...KCCCCCCCCCCCCK.....","...KCCcCCCCCCcCCK.....","...KCCCCcKKcCCCCK.....","...KCCCcK..KcCCCK.....",
    "...KBBBK....KBBBK.....","...KBBBK....KBBBK.....","..KBBBBK....KBBBBK....","..KKKKKK....KKKKKK...."
  ],
  FT_LIGHT: [
    "......KKKKKKKK........",".....KHHHHHHHHK.......","....KHHhHHHHHhHK......","....KKKKKKKKKKKKK.....",
    ".....KSSSSESSSSK......","......KSSSSsSSK.......",".....KKSSWWSSKK.......","....KCCCCAWCCCCKKKK...",
    "...KCCCCCCCCCCCCCCSSK.","...KCCcCCCCCCCCCCSSSK.","...KCCCCCCCCCCCcKKKK..","....KCCCCCCCAACCK.....",
    "....KCCCCCCCCCCCK.....","....KCCcCCCCcCCCK.....","...KCCCcK..KcCCCK.....","...KBBBK....KBBBK.....",
    "..KBBBK......KBBBK....","..KBBBBK....KBBBBK....","..KKKKKK....KKKKKK....","......................"
  ],
  FT_HEAVY: [
    "........KKKKKKKK......",".......KHHHHHHHHK.....","......KHHhHHHHHhHK....","......KKKKKKKKKKKKK...",
    ".......KSSSSESSSSK....",".......KSSSSSSsSSK....","......KKSSWWSSSK......",".....KCCCCAWCCCCKKKK..",
    "....KCCCCCCCCCCCCCCAAK","....KCCCCCCCCCCCCCCSSK","....KCCcCCCCCCCCCKKKK.",".....KCCCCCCCCCCK.....",
    ".....KCCcCCCCcCCK.....","....KCCCcK..KcCCCK....","...KBBBK......KBBBK...","..KBBBK........KBBBK..",
    ".KBBBBK........KBBBBK.",".KKKKKK........KKKKKK.","......................","......................"
  ],
  FT_BLOCK: [
    "......KKKKKKKK........",".....KHHHHHHHHK.......","....KHHhHHHHHhHK......","....KKKKKKKKKKKKK.....",
    ".....KSSSSESSSSK......",".....KSSSKKKKKK.......",".....KSSKCCCCSSK......","....KCCCKCCCCSSK......",
    "....KCCCKCCCCCAK......","....KCCcKCCCCCAK......","....KCCCKCCCCCCK......","....KCCCCCCCCCCK......",
    "....KCCcCCCCcCCK......","....KCCCcKKcCCCK......","....KBBBK..KBBBK......","...KBBBK....KBBBK.....",
    "...KBBBBK..KBBBBK.....","...KKKKKK..KKKKKK.....","......................","......................"
  ],
  FT_HIT: [
    "....KKKKKKKK..........","...KHHHHHHHHK.........","..KHHhHHHHHhHK........","..KKKKKKKKKKKKK.......",
    "...KSSSSESSSSK........","....KSSSSsSSK.........","....KKSSWWSSK.........","...KCCCCAWCCCKK.......",
    "..KSCCCCCCCCCCCK......","..KKCCCCCCCCCCCSK.....","...KCCCCCCCCCCCKK.....","....KCCCCCAACCCK......",
    "....KCCcCCCCcCCK......","....KCCCcKKcCCCK......","....KBBBK..KBBBK......","...KBBBK....KBBBK.....",
    "...KBBBBK..KBBBBK.....","...KKKKKK..KKKKKK.....","......................","......................"
  ],
  FT_KO: [
    "......................","......................","......................","......................",
    "......................","......................","......................","......................",
    "......................","......................","......................","......................",
    "....KKKK..............","..KKHHHHKK...KKKKKK...",".KHHhHHSSSKKKCCCCCCKK.",".KHHSSSSSCCCCAWCCCCBBK",
    "..KKKKKKKKCCCCCCCCBBBK",".........KKKKKKKKKKKK.","......................","......................"
  ],
  STAND_IDLE: [
    ".....KKKKKKKKK........","....KGGGGGGGGGKK......","...KGGgGAAAAGgGGK.....","...KGGGGGGGGGGGGK.....",
    "....KGGEEGGGEEGGK.....","....KGGGGgGGGGGGK.....","..KKKGGGAAAAAGGGKKK...",".KAAAKGGGGGGGGGKAAAK..",
    ".KAAAKGGgGGGGgGKAAAK..","..KKKGGGGGGGGGGGKKK...","...KGGgGAAAAAGgGGK....","...KGGGGGGGGGGGGGK....",
    "....KGGGAAAAAGGGK.....","....KGGGGGGGGGGGK.....","...KGGgGGKKGGgGGGK....","...KGGGKK..KKGGGGK....",
    "..KGGGK......KGGGK....","..KKKK........KKKK...."
  ],
  STAND_PUNCH: [
    ".....KKKKKKKKK........","....KGGGGGGGGGKK......","...KGGgGAAAAGgGGK.....","...KGGGGGGGGGGGGK.....",
    "....KGGEEGGGEEGGK.....","....KGGGGgGGGGGGK.....","..KKKGGGAAAAAGGGKKKK..",".KAAAKGGGGGGGGGGAAAGGK",
    ".KAAAKGGGGGGGGGGgGGGGK","..KKKGGGGGGGGGGGGKKKK.","...KGGgGAAAAAGgGGK....","...KGGGGGGGGGGGGK.....",
    "....KGGGAAAAAGGGK.....","....KGGgGGKKGGgGGK....","...KGGGK....KGGGGK....","...KKKK......KKKK.....",
    "......................","......................"
  ],

  buildPalette(cp) {
    return { K:"#0e0604", S:"#f2c49b", s:"#c79169", E:"#120906", C:cp.C, c:cp.c, H:cp.H, h:cp.h, A:cp.A, W:cp.W, B:cp.B };
  },

  bakeFighterSet(p) {
    return {
      idle: this.bakeMatrix(this.FT_IDLE, p), light: this.bakeMatrix(this.FT_LIGHT, p),
      heavy: this.bakeMatrix(this.FT_HEAVY, p), block: this.bakeMatrix(this.FT_BLOCK, p),
      hit: this.bakeMatrix(this.FT_HIT, p), ko: this.bakeMatrix(this.FT_KO, p),
      idleL: this.bakeMatrix(this.FT_IDLE, p, true), lightL: this.bakeMatrix(this.FT_LIGHT, p, true),
      heavyL: this.bakeMatrix(this.FT_HEAVY, p, true), blockL: this.bakeMatrix(this.FT_BLOCK, p, true),
      hitL: this.bakeMatrix(this.FT_HIT, p, true), koL: this.bakeMatrix(this.FT_KO, p, true),
    };
  },

  init() {
    COSTUMES.forEach(c => {
      const p = this.buildPalette(c.pal);
      this.costumes[c.id] = {
        td: {
          down: [this.bakeMatrix(this.TD_BASE_DOWN, p), this.bakeMatrix(this.TD_WALK1_DOWN, p), this.bakeMatrix(this.TD_WALK2_DOWN, p)],
          up: [this.bakeMatrix(this.TD_BASE_UP, p), this.bakeMatrix(this.TD_BASE_UP, p, true)],
          right: [this.bakeMatrix(this.TD_BASE_SIDE, p)], left: [this.bakeMatrix(this.TD_BASE_SIDE, p, true)],
          pose: this.bakeMatrix(this.TD_POSE, p),
        },
        ft: this.bakeFighterSet(p),
      };
    });

    const npcs = {
      joseph: { C:"#b88c5a", c:"#805c34", H:"#e8dec8", h:"#f7e6c4", A:"#e87a24", W:"#69381d", B:"#3a1e11" },
      trainer: { C:"#cf3d2e", c:"#822016", H:"#1c120d", h:"#473328", A:"#f5b942", W:"#f7e6c4", B:"#24140d" },
      kenji: { C:"#5e432d", c:"#3b2819", H:"#261710", h:"#4a3023", A:"#e87a24", W:"#f7e6c4", B:"#1e100a" },
      informant: { C:"#3a2920", c:"#1f1510", H:"#804019", h:"#b8561a", A:"#f5b942", W:"#d9b98b", B:"#120a07" },
      brawler: { C:"#8a291e", c:"#54140d", H:"#d45520", h:"#f5b942", A:"#f7e6c4", W:"#cf3d2e", B:"#1c0e08" },
      boss: { C:"#301710", c:"#170a07", H:"#f5b942", h:"#fff0c4", A:"#cf3d2e", W:"#e87a24", B:"#0e0604" },
    };
    for (const [k, pal] of Object.entries(npcs)) {
      const p = this.buildPalette(pal);
      this.actors[k] = { td: this.bakeMatrix(this.TD_BASE_DOWN, p), ft: this.bakeFighterSet(p) };
    }

    const spPal = { K:"#0b0f17", G:"#2f5785", g:"#6396c9", A:"#f5b942", E:"#fff4b8" };
    const csPal = { K:"#120705", G:"#a82d1f", g:"#e87a24", A:"#f5b942", E:"#f7e6c4" };
    this.stands = {
      player: { idleR: this.bakeMatrix(this.STAND_IDLE, spPal), idleL: this.bakeMatrix(this.STAND_IDLE, spPal, true), punchR: this.bakeMatrix(this.STAND_PUNCH, spPal), punchL: this.bakeMatrix(this.STAND_PUNCH, spPal, true) },
      enemy: { idleR: this.bakeMatrix(this.STAND_IDLE, csPal), idleL: this.bakeMatrix(this.STAND_IDLE, csPal, true), punchR: this.bakeMatrix(this.STAND_PUNCH, csPal), punchL: this.bakeMatrix(this.STAND_PUNCH, csPal, true) },
    };

    const mkTile = fn => { const c = this.makeCanvas(16, 16); fn(c.getContext("2d")); return c; };
    this.tiles.lobbyFloor = mkTile(x => { x.fillStyle="#5c3119"; x.fillRect(0,0,16,16); x.fillStyle="#703c1e"; x.fillRect(0,0,8,8); x.fillRect(8,8,8,8); x.fillStyle="#482411"; x.fillRect(0,7,16,1); x.fillRect(7,0,1,16); x.fillStyle="#8a4b26"; x.fillRect(1,1,2,2); x.fillRect(9,9,2,2); });
    this.tiles.roomFloor = mkTile(x => { x.fillStyle="#4f2a15"; x.fillRect(0,0,16,16); x.fillStyle="#62351b"; x.fillRect(0,1,16,6); x.fillRect(0,9,16,6); x.fillStyle="#361a0c"; x.fillRect(0,7,16,1); x.fillRect(0,15,16,1); x.fillRect(5,0,1,8); x.fillRect(12,8,1,8); });
    this.tiles.stoneFloor = mkTile(x => { x.fillStyle="#6e4229"; x.fillRect(0,0,16,16); x.fillStyle="#825033"; x.fillRect(1,1,6,6); x.fillRect(9,1,6,6); x.fillRect(1,9,14,6); x.fillStyle="#452616"; x.fillRect(0,0,16,1); x.fillRect(0,8,16,1); x.fillRect(8,0,1,8); });
    this.tiles.dojoFloor = mkTile(x => { x.fillStyle="#b5844a"; x.fillRect(0,0,16,16); x.fillStyle="#c99659"; x.fillRect(1,1,14,14); x.fillStyle="#593017"; x.fillRect(0,0,16,1); x.fillRect(0,15,16,1); });
    this.tiles.wall = mkTile(x => { x.fillStyle="#2b160c"; x.fillRect(0,0,16,16); x.fillStyle="#4a2616"; x.fillRect(1,1,14,5); x.fillRect(1,8,6,5); x.fillRect(9,8,6,5); x.fillStyle="#8a4822"; x.fillRect(0,14,16,2); });
  }
};
