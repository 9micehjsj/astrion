(function () {
  "use strict";

  window.BW = window.BW || {};
  const C = window.BW.Config;

  function createCamera(worldW, worldH) {
    const cam = {
      x: 0, y: 0, viewW: 640, viewH: 360, zoom: 2, worldW, worldH,
    };

    function resize(canvas) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rawZoom = Math.min(vw / C.CAMERA.TARGET_VIEW_W, vh / C.CAMERA.TARGET_VIEW_H);
      cam.zoom = Math.max(C.CAMERA.MIN_ZOOM, Math.min(C.CAMERA.MAX_ZOOM, Math.floor(rawZoom)));
      cam.viewW = Math.ceil(vw / cam.zoom);
      cam.viewH = Math.ceil(vh / cam.zoom);
      canvas.width = cam.viewW;
      canvas.height = cam.viewH;
      canvas.style.width = `${cam.viewW * cam.zoom}px`;
      canvas.style.height = `${cam.viewH * cam.zoom}px`;
    }

    function snapTo(targetX, targetY) {
      const dest = computeTarget(targetX, targetY);
      cam.x = dest.x;
      cam.y = dest.y;
    }

    function computeTarget(targetX, targetY) {
      let tx = targetX - cam.viewW / 2;
      let ty = targetY - cam.viewH / 2 - 14;
      if (cam.viewW >= cam.worldW) tx = (cam.worldW - cam.viewW) / 2;
      else tx = Math.max(0, Math.min(cam.worldW - cam.viewW, tx));
      if (cam.viewH >= cam.worldH) ty = (cam.worldH - cam.viewH) / 2;
      else ty = Math.max(0, Math.min(cam.worldH - cam.viewH, ty));
      return { x: tx, y: ty };
    }

    function update(dt, targetX, targetY) {
      const dest = computeTarget(targetX, targetY);
      const t = 1 - Math.exp(-C.CAMERA.SMOOTH * dt);
      cam.x += (dest.x - cam.x) * t;
      cam.y += (dest.y - cam.y) * t;
    }

    return { state: cam, resize, snapTo, update };
  }

  window.BW.Camera = { create: createCamera };
})();