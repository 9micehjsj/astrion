(function () {
  "use strict";

  window.BW = window.BW || {};
  const C = window.BW.Config;
  const P = C.PALETTE;

  function createRenderer(canvas, envSprites, charSprites, map) {
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    function drawCarpetRect(c) {
      const { x, y, w, h, style } = c;
      if (style === "runner") {
        ctx.fillStyle = P.goldDark; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = P.gold; ctx.fillRect(x + 2, y, w - 4, h);
        ctx.fillStyle = P.crimsonDark; ctx.fillRect(x + 5, y, w - 10, h);
        ctx.fillStyle = P.crimson; ctx.fillRect(x + 7, y, w - 14, h);
        for (let ry = y + 16; ry < y + h - 8; ry += 36) {
          ctx.fillStyle = P.gold;
          ctx.fillRect(x + w / 2 - 6, ry, 12, 2);
          ctx.fillRect(x + w / 2 - 4, ry - 2, 8, 6);
          ctx.fillStyle = P.crimsonDark;
          ctx.fillRect(x + w / 2 - 2, ry, 4, 2);
        }
      } else {
        ctx.fillStyle = P.goldDark; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = P.gold; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
        ctx.fillStyle = style === "welcome" ? "#7a2324" : "#87252b";
        ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
        ctx.fillStyle = "#b03a38"; ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
        ctx.strokeStyle = P.goldBright; ctx.lineWidth = 1;
        ctx.strokeRect(x + 10.5, y + 10.5, w - 21, h - 21);
      }
    }

    function drawFloor() {
      const ts = C.TILE_SIZE;
      for (let row = 2; row < C.MAP_ROWS - 2; row++) {
        for (let col = 1; col < C.MAP_COLS - 1; col++) {
          const x = col * ts, y = row * ts;
          if (map.isStoneTile(col, row)) ctx.drawImage(envSprites.stoneTiles[(col + row) % 2], x, y);
          else ctx.drawImage(envSprites.woodTiles[(col * 3 + row * 5) % 3], x, y);
        }
      }
      ctx.strokeStyle = "#8a5a2d"; ctx.lineWidth = 2; ctx.strokeRect(256, 160, 256, 192);
      ctx.strokeStyle = "#e6b85a"; ctx.lineWidth = 1; ctx.strokeRect(257.5, 161.5, 253, 189);
      for (const carpet of map.CARPETS) drawCarpetRect(carpet);
      const wallGrad = ctx.createLinearGradient(0, 64, 0, 82);
      wallGrad.addColorStop(0, "rgba(24, 11, 7, 0.42)");
      wallGrad.addColorStop(1, "rgba(24, 11, 7, 0)");
      ctx.fillStyle = wallGrad; ctx.fillRect(32, 64, 704, 18);
    }

    function drawNorthWall(time) {
      for (let col = 1; col < C.MAP_COLS - 1; col++) {
        ctx.drawImage(envSprites.wallSegments[col % 2], col * C.TILE_SIZE, 0);
      }
      for (const pxPos of map.WALL_PILLARS) ctx.drawImage(envSprites.pillar, pxPos, 0);
      for (const decor of map.WALL_DECOR) ctx.drawImage(envSprites[decor.kind], decor.x, decor.y);
      for (const door of map.DOORS) {
        ctx.drawImage(envSprites.doors[door.variant], door.x, door.y);
        drawWallTag(door.x + door.w / 2, 62, door.label);
      }
      const sFrame = Math.floor(time * 5.2) % 2;
      for (const sc of map.WALL_SCONCES) ctx.drawImage(envSprites.sconceFrames[sFrame], sc.x, sc.y);
    }

    function drawWallTag(cx, y, text) {
      ctx.font = "bold 7px 'Courier New', monospace";
      const tw = Math.ceil(ctx.measureText(text).width);
      const bx = Math.round(cx - tw / 2 - 4), by = Math.round(y - 7);
      ctx.fillStyle = "rgba(31, 16, 11, 0.92)"; ctx.fillRect(bx, by, tw + 8, 9);
      ctx.strokeStyle = "#b57a2e"; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, tw + 7, 8);
      ctx.fillStyle = "#ffe59c"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(text, Math.round(cx), by + 5);
    }

    function drawOuterFrame() {
      ctx.fillStyle = "#26140e";
      ctx.fillRect(0, 0, 32, C.WORLD_H); ctx.fillRect(C.WORLD_W - 32, 0, 32, C.WORLD_H);
      ctx.fillStyle = "#5c331d";
      ctx.fillRect(26, 0, 6, C.WORLD_H); ctx.fillRect(C.WORLD_W - 32, 0, 6, C.WORLD_H);
      ctx.fillStyle = "#d19843";
      ctx.fillRect(30, 0, 2, C.WORLD_H - 64); ctx.fillRect(C.WORLD_W - 32, 0, 2, C.WORLD_H - 64);
      ctx.fillStyle = "#26140e"; ctx.fillRect(0, C.WORLD_H - 64, C.WORLD_W, 64);
      ctx.fillStyle = "#4d2918"; ctx.fillRect(26, C.WORLD_H - 64, C.WORLD_W - 52, 16);
      ctx.fillStyle = "#8a522a"; ctx.fillRect(26, C.WORLD_H - 64, C.WORLD_W - 52, 4);
      ctx.fillStyle = "#d9a043"; ctx.fillRect(30, C.WORLD_H - 64, C.WORLD_W - 60, 2);
      ctx.fillStyle = "#6e1f24"; ctx.fillRect(344, C.WORLD_H - 64, 80, 14);
      ctx.fillStyle = "#e8b43c";
      ctx.fillRect(344, C.WORLD_H - 64, 2, 14); ctx.fillRect(422, C.WORLD_H - 64, 2, 14);
    }

    function drawShadow(cx, cy, rx, ry) {
      ctx.fillStyle = "rgba(22, 10, 6, 0.34)";
      ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    }

    function drawCharacter(entity, time, isPlayer) {
      const sheet = charSprites[entity.spriteKey];
      const frames = sheet[entity.facing] || sheet.down;
      const frameIdx = isPlayer ? window.BW.Player.getWalkFrame(entity) : 0;
      const sprite = frames[frameIdx];
      const breathe = entity.moving ? 0 : Math.sin(time * 2.6 + (entity.phase || 0)) > 0.45 ? -1 : 0;
      const dx = Math.round(entity.x - 12), dy = Math.round(entity.y - 30 + breathe);
      drawShadow(entity.x, entity.y - 1, 8, 3.5);
      ctx.drawImage(sprite, dx, dy);
    }

    function drawProp(prop, time) {
      const drawX = Math.round(prop.anchorX + prop.drawOffsetX);
      const drawY = Math.round(prop.anchorY + prop.drawOffsetY);
      if (prop.shadow) drawShadow(prop.shadow.cx, prop.shadow.cy, prop.shadow.rx, prop.shadow.ry);
      if (prop.type === "fountain") {
        const fFrame = Math.floor(time * 3.8) % envSprites.fountainFrames.length;
        ctx.drawImage(envSprites.fountainFrames[fFrame], drawX, drawY);
      } else if (prop.type === "lantern") {
        const lFrame = Math.floor(time * 6 + prop.anchorX * 0.1) % 2;
        ctx.drawImage(envSprites.lanternFrames[lFrame], drawX, drawY);
      } else if (prop.type === "plant") ctx.drawImage(envSprites.plants[prop.variant || 0], drawX, drawY);
      else ctx.drawImage(envSprites[prop.type], drawX, drawY);
    }

    function drawParticles(particles) {
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.fillStyle = p.color; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
    }

    function drawAtmosphere(time) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      const beamAlpha = 0.08 + Math.sin(time * 0.7) * 0.015;
      ctx.fillStyle = `rgba(255, 198, 96, ${beamAlpha})`;
      ctx.beginPath(); ctx.moveTo(356, 56); ctx.lineTo(412, 56); ctx.lineTo(492, 326); ctx.lineTo(298, 326); ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(255, 224, 140, ${beamAlpha * 0.85})`;
      ctx.beginPath(); ctx.moveTo(372, 56); ctx.lineTo(396, 56); ctx.lineTo(436, 268); ctx.lineTo(342, 268); ctx.closePath(); ctx.fill();
      for (let i = 0; i < map.LIGHTS.length; i++) {
        const l = map.LIGHTS[i], flicker = 1 + Math.sin(time * 5.1 + i * 1.9) * 0.06, r = l.radius * flicker;
        const grad = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, r);
        grad.addColorStop(0, `rgba(${l.color}, ${l.alpha * flicker})`);
        grad.addColorStop(1, `rgba(${l.color}, 0)`);
        ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(l.x, l.y, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function drawInteractionPrompt(target, time) {
      if (!target) return;
      const bounce = Math.round(Math.sin(time * 6) * 2);
      const px = Math.round(target.promptX), py = Math.round(target.promptY + bounce);
      ctx.font = "bold 8px 'Courier New', monospace";
      const label = `[E] ${target.label}`, tw = Math.ceil(ctx.measureText(label).width), w = tw + 12, h = 14;
      const bx = Math.round(px - w / 2), by = Math.round(py - h);
      ctx.fillStyle = "rgba(33, 17, 11, 0.94)"; ctx.fillRect(bx, by, w, h);
      ctx.strokeStyle = "#f5c654"; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, w - 1, h - 1);
      ctx.fillStyle = "#f5c654"; ctx.fillRect(px - 2, by + h, 4, 2); ctx.fillRect(px - 1, by + h + 2, 2, 1);
      ctx.fillStyle = "#fff1d0"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(label, px, by + h / 2 + 0.5);
    }

    function render(state) {
      const { camera, player, npcs, particles, nearestInteract, time, dialogueOpen } = state;
      const viewW = camera.viewW, viewH = camera.viewH;
      ctx.imageSmoothingEnabled = false; ctx.fillStyle = "#180d09"; ctx.fillRect(0, 0, viewW, viewH);
      ctx.save(); ctx.translate(-Math.round(camera.x), -Math.round(camera.y));
      drawFloor(); drawNorthWall(time);
      const queue = [];
      for (const prop of map.PROPS) queue.push({ sortY: prop.anchorY, kind: "prop", data: prop });
      for (const npc of npcs) queue.push({ sortY: npc.y, kind: "npc", data: npc });
      queue.push({ sortY: player.y, kind: "player", data: player });
      queue.sort((a, b) => a.sortY - b.sortY);
      for (const item of queue) {
        if (item.kind === "prop") drawProp(item.data, time);
        else if (item.kind === "npc") drawCharacter(item.data, time, false);
        else drawCharacter(item.data, time, true);
      }
      drawOuterFrame(); drawParticles(particles); drawAtmosphere(time);
      if (!dialogueOpen && nearestInteract) drawInteractionPrompt(nearestInteract, time);
      ctx.restore();
      const vig = ctx.createRadialGradient(viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.34, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.72);
      vig.addColorStop(0, "rgba(0, 0, 0, 0)"); vig.addColorStop(1, "rgba(22, 10, 6, 0.34)");
      ctx.fillStyle = vig; ctx.fillRect(0, 0, viewW, viewH);
    }

    return { render };
  }

  window.BW.Renderer = { create: createRenderer };
})();