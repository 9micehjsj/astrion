(function () {
  "use strict";

  window.BW = window.BW || {};

  function createSurface(w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    return { canvas, ctx };
  }

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  function drawMatrix(ctx, rows, map, ox, oy) {
    const startX = Math.floor(ox || 0);
    const startY = Math.floor(oy || 0);
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === "." || ch === " ") continue;
        const color = map[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(startX + x, startY + y, 1, 1);
      }
    }
  }

  function drawEllipsePx(ctx, cx, cy, rx, ry, color) {
    ctx.fillStyle = color;
    const minY = Math.floor(cy - ry);
    const maxY = Math.ceil(cy + ry);
    for (let y = minY; y <= maxY; y++) {
      const ny = (y + 0.5 - cy) / ry;
      if (Math.abs(ny) > 1) continue;
      const span = Math.floor(rx * Math.sqrt(1 - ny * ny));
      if (span >= 0) {
        ctx.fillRect(Math.floor(cx - span), y, span * 2 + 1, 1);
      }
    }
  }

  function parseHex(hex) {
    const clean = hex.replace("#", "");
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }

  // Чёткая 1px обводка вокруг силуэта спрайта (работает без внешних картинок и без CORS)
  function applyOutline(canvas, outlineHex) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const img = ctx.getImageData(0, 0, w, h);
    const src = new Uint8ClampedArray(img.data);
    const data = img.data;
    const [or, og, ob] = parseHex(outlineHex || window.BW.Config.PALETTE.outline);

    const isOpaque = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return false;
      return src[(y * w + x) * 4 + 3] > 20;
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (src[idx + 3] > 20) continue;
        if (
          isOpaque(x - 1, y) ||
          isOpaque(x + 1, y) ||
          isOpaque(x, y - 1) ||
          isOpaque(x, y + 1)
        ) {
          data[idx] = or;
          data[idx + 1] = og;
          data[idx + 2] = ob;
          data[idx + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function mirrorCanvas(source) {
    const { canvas, ctx } = createSurface(source.width, source.height);
    ctx.save();
    ctx.translate(source.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(source, 0, 0);
    ctx.restore();
    return canvas;
  }

  function seededRand(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  window.BW.Pix = {
    createSurface,
    px,
    drawMatrix,
    drawEllipsePx,
    applyOutline,
    mirrorCanvas,
    seededRand,
  };
})();