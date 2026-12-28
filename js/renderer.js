(function () {
  "use strict";

  window.BW = window.BW || {};
  const C = window.BW.Config;
  const P = C.PALETTE;

  function createRenderer(canvas, envSprites, charSprites) {
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    function drawCarpetRect(c) {
      const { x, y, w, h, style, main, trim } = c;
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
        ctx.fillStyle = trim || P.gold; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = main || "#87252b"; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
        ctx.strokeStyle = trim || P.goldBright;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 8.5, y + 8.5, w - 17, h - 17);
      }
    }

    function drawFloor(map, isPersonal, isStory) {
      const ts = C.TILE_SIZE;
      const cols = Math.floor(map.width / ts);
      const rows = Math.floor(map.height / ts);

      for (let row = 2; row < rows - 1; row++) {
        for (let col = 1; col < cols - 1; col++) {
          const x = col * ts, y = row * ts;
          if (isPersonal || isStory) {
            ctx.fillStyle = (col + row) % 2 === 0 ? map.theme.floorA : map.theme.floorB;
            ctx.fillRect(x, y, ts, ts);
            ctx.fillStyle = "rgba(0,0,0,0.14)";
            ctx.fillRect(x, y + ts - 1, ts, 1);
            ctx.fillRect(x + ts - 1, y, 1, ts);
          } else if (map.isStoneTile(col, row)) {
            ctx.drawImage(envSprites.stoneTiles[(col + row) % 2], x, y);
          } else {
            ctx.drawImage(envSprites.woodTiles[(col * 3 + row * 5) % 3], x, y);
          }
        }
      }

      if (isStory && (map.storyKind === "jail" || map.storyKind === "fire_cell")) {
        // Боковые стены тюремной камеры и коридор
        ctx.fillStyle = "#1b1d26";
        ctx.fillRect(32, 64, 60, 108);
        ctx.fillRect(420, 64, 60, 108);
        ctx.fillStyle = "#2b2f3d";
        ctx.fillRect(88, 64, 4, 108);
        ctx.fillRect(420, 64, 4, 108);
        // Небольшие трещины на бетонном полу
        ctx.fillStyle = "rgba(0,0,0,0.32)";
        ctx.fillRect(184, 114, 18, 1);
        ctx.fillRect(192, 115, 1, 8);
        ctx.fillRect(306, 250, 22, 1);
        ctx.fillRect(318, 246, 1, 10);
      }

      if (!isPersonal && !isStory) {
        ctx.strokeStyle = "#8a5a2d"; ctx.lineWidth = 2; ctx.strokeRect(256, 160, 256, 192);
        ctx.strokeStyle = "#e6b85a"; ctx.lineWidth = 1; ctx.strokeRect(257.5, 161.5, 253, 189);
      }
      for (const carpet of map.carpets || []) drawCarpetRect(carpet);

      const g = ctx.createLinearGradient(0, 64, 0, 82);
      g.addColorStop(0, "rgba(18,8,5,0.44)");
      g.addColorStop(1, "rgba(18,8,5,0)");
      ctx.fillStyle = g;
      ctx.fillRect(32, 64, map.width - 64, 18);
    }

    function drawWalls(map, time, isPersonal, isStory) {
      const cols = Math.floor(map.width / 32);
      if (isPersonal || isStory) {
        ctx.fillStyle = "#170e12"; ctx.fillRect(32, 0, map.width - 64, 8);
        ctx.fillStyle = map.theme.wallMain; ctx.fillRect(32, 8, map.width - 64, 34);
        ctx.fillStyle = map.theme.wallTrim; ctx.fillRect(32, 42, map.width - 64, 22);
        ctx.fillStyle = isStory ? "#8a6d48" : "#f2c65e"; ctx.fillRect(32, 42, map.width - 64, 2);
        ctx.fillStyle = "#1b1014"; ctx.fillRect(32, 60, map.width - 64, 4);

        if (isStory && (map.storyKind === "jail" || map.storyKind === "fire_cell")) {
          // Узкое зарешёченное окно камеры
          ctx.fillStyle = "#0f111a";
          ctx.fillRect(216, 14, 80, 26);
          ctx.fillStyle = map.storyKind === "fire_cell" ? "#d95b21" : "#3a4d75";
          ctx.fillRect(218, 16, 76, 22);
          ctx.fillStyle = "#1b1d26";
          for (let bx = 228; bx < 292; bx += 14) {
            ctx.fillRect(bx, 14, 3, 26);
          }
          // Номер камеры
          drawPixelTag(256, 52, "КАМЕРА №4", "#e6d8bd");
          if (map.storyKind === "fire_cell") {
            const flicker = Math.sin(time * 14) * 0.08;
            ctx.fillStyle = `rgba(255, 110, 28, ${0.24 + flicker})`;
            ctx.fillRect(32, 8, map.width - 64, 56);
          }
        } else if (isStory && map.storyKind === "plane") {
          // Иллюминаторы ночного рейса
          for (let wx = 78; wx <= 406; wx += 82) {
            ctx.fillStyle = "#0e0c21";
            ctx.fillRect(wx, 14, 32, 24);
            ctx.fillStyle = "#2b386b";
            ctx.fillRect(wx + 2, 16, 28, 20);
            ctx.fillStyle = "#6273b0";
            ctx.fillRect(wx + 4, 18, 10, 6);
          }
        } else if (isStory && map.storyKind === "courtyard") {
          ctx.fillStyle = "#e88435";
          ctx.fillRect(32, 8, map.width - 64, 24);
          ctx.fillStyle = "#f7bd5c";
          ctx.fillRect(32, 26, map.width - 64, 12);
        } else if (isStory && map.storyKind === "terrace") {
          ctx.fillStyle = "#b8362a";
          ctx.fillRect(32, 8, map.width - 64, 24);
          ctx.fillStyle = "#f07c2b";
          ctx.fillRect(32, 26, map.width - 64, 12);
        }
      } else {
        for (let col = 1; col < cols - 1; col++) ctx.drawImage(envSprites.wallSegments[col % 2], col * 32, 0);
        for (const pxPos of map.wallPillars) ctx.drawImage(envSprites.pillar, pxPos, 0);
        for (const decor of map.wallDecor) ctx.drawImage(envSprites[decor.kind], decor.x, decor.y);
        for (const door of map.doors) {
          ctx.drawImage(envSprites.doors[door.variant], door.x, door.y);
          drawPixelTag(door.x + door.w / 2, 62, door.label, "#ffe59c");
        }
        const sf = Math.floor(time * 5.2) % 2;
        for (const sc of map.wallSconces) ctx.drawImage(envSprites.sconceFrames[sf], sc.x, sc.y);
      }
    }

    function drawPrisonBars(bars) {
      const { y, xStart, xEnd } = bars;
      const topY = y - 54;
      // Горизонтальные стальные перекладины
      ctx.fillStyle = "#0e0f17";
      ctx.fillRect(xStart, topY, xEnd - xStart, 6);
      ctx.fillRect(xStart, y - 4, xEnd - xStart, 6);
      ctx.fillRect(xStart, y - 28, xEnd - xStart, 4);
      ctx.fillStyle = "#4b5266";
      ctx.fillRect(xStart, topY + 1, xEnd - xStart, 2);
      ctx.fillRect(xStart, y - 3, xEnd - xStart, 2);
      // Вертикальные прутья
      for (let x = xStart; x <= xEnd; x += 16) {
        ctx.fillStyle = "#0e0f17";
        ctx.fillRect(x - 2, topY, 5, y - topY + 2);
        ctx.fillStyle = "#6c7691";
        ctx.fillRect(x - 1, topY + 1, 2, y - topY - 1);
      }
      // Замок камеры по центру
      const mid = Math.round((xStart + xEnd) / 2);
      ctx.fillStyle = "#17141f";
      ctx.fillRect(mid - 7, y - 34, 14, 12);
      ctx.fillStyle = "#f0c654";
      ctx.fillRect(mid - 5, y - 32, 10, 8);
      ctx.fillStyle = "#17141f";
      ctx.fillRect(mid - 1, y - 29, 2, 4);
    }

    function drawOuterFrame(map, isPersonal, isStory) {
      const w = map.width, h = map.height;
      const bottomY = isPersonal || isStory ? h - 36 : h - 64;
      ctx.fillStyle = "#1b1011";
      ctx.fillRect(0, 0, 32, h);
      ctx.fillRect(w - 32, 0, 32, h);
      ctx.fillRect(0, bottomY, w, h - bottomY);
      ctx.fillStyle = isPersonal || isStory ? (map.theme.wallTrim || "#d19843") : "#d19843";
      ctx.fillRect(30, 0, 2, bottomY);
      ctx.fillRect(w - 32, 0, 2, bottomY);
      ctx.fillRect(30, bottomY, w - 60, 2);
      if (isPersonal) {
        drawPixelTag(w / 2, bottomY + 12, "▼ В ЛОББИ", "#ffe69e");
      } else if (isStory) {
        drawPixelTag(w / 2, bottomY + 14, map.theme.label, "#ffe69e");
      }
    }

    function drawPixelTag(cx, y, text, color) {
      ctx.font = "bold 8px 'Pixelify Sans', monospace";
      const tw = Math.ceil(ctx.measureText(text).width);
      const bx = Math.round(cx - tw / 2 - 4);
      const by = Math.round(y - 8);
      ctx.fillStyle = "rgba(18, 9, 10, 0.94)";
      ctx.fillRect(bx, by, tw + 8, 11);
      ctx.strokeStyle = "#d19843";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, tw + 7, 10);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#000";
      ctx.fillText(text, Math.round(cx) + 1, by + 6);
      ctx.fillStyle = color || "#fff2d6";
      ctx.fillText(text, Math.round(cx), by + 5);
    }

    function drawShadow(cx, cy, rx, ry) {
      ctx.fillStyle = "rgba(18, 8, 5, 0.36)";
      ctx.beginPath();
      ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawCharacter(entity, time, isLocal, isRemote) {
      const sheet = charSprites[entity.charId || entity.spriteKey] || charSprites.jotaro;
      const frames = sheet[entity.facing] || sheet.down;
      const frameIdx = isLocal || entity.moving ? window.BW.Player.getWalkFrame({ moving: entity.moving, animTime: entity.animTime || time }) : 0;
      const breathe = entity.moving ? 0 : Math.sin(time * 2.6 + (entity.phase || 0)) > 0.45 ? -1 : 0;
      drawShadow(entity.x, entity.y - 1, 8, 3.5);
      ctx.drawImage(frames[frameIdx], Math.round(entity.x - 12), Math.round(entity.y - 30 + breathe));
      if (isRemote && entity.name) {
        drawPixelTag(entity.x, entity.y - 34, entity.name, "#b8f2ff");
        if (entity.chatText) drawPixelTag(entity.x, entity.y - 47, entity.chatText, "#fff8d6");
      } else if (entity.showName && entity.name) {
        drawPixelTag(entity.x, entity.y - 34, entity.name, "#ffe69e");
      }
    }

    function drawProp(prop, time) {
      const drawX = Math.round(prop.anchorX + prop.drawOffsetX);
      const drawY = Math.round(prop.anchorY + prop.drawOffsetY);
      if (prop.shadow) drawShadow(prop.shadow.cx, prop.shadow.cy, prop.shadow.rx, prop.shadow.ry);
      let img = null;
      if (prop.type === "fountain") img = envSprites.fountainFrames[Math.floor(time * 3.8) % 3];
      else if (prop.type === "lantern") img = envSprites.lanternFrames[Math.floor(time * 6 + prop.anchorX * 0.1) % 2];
      else if (prop.type === "fireplace") img = envSprites.fireplaceFrames[Math.floor(time * 7) % 2];
      else if (prop.type === "plant") img = envSprites.plants[prop.variant || 0];
      else img = envSprites[prop.type];
      if (img) ctx.drawImage(img, drawX, drawY);
    }

    function drawAtmosphere(map, time, isPersonal, isStory) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      if (!isPersonal && !isStory) {
        const a = 0.08 + Math.sin(time * 0.7) * 0.015;
        ctx.fillStyle = `rgba(255,198,96,${a})`;
        ctx.beginPath();
        ctx.moveTo(356, 56); ctx.lineTo(412, 56); ctx.lineTo(492, 326); ctx.lineTo(298, 326); ctx.closePath(); ctx.fill();
      }
      const lights = map.lights || [];
      for (let i = 0; i < lights.length; i++) {
        const l = lights[i];
        const fl = 1 + Math.sin(time * 5.2 + i * 1.9) * 0.06;
        const grad = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.radius * fl);
        grad.addColorStop(0, `rgba(${l.color}, ${l.alpha * fl})`);
        grad.addColorStop(1, `rgba(${l.color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.radius * fl, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function render(state) {
      const { map, isPersonal, camera, player, npcs, remotes, particles, nearestInteract, time, dialogueOpen } = state;
      const isStory = Boolean(map.isStory);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#140b08";
      ctx.fillRect(0, 0, camera.viewW, camera.viewH);
      ctx.save();
      ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

      drawFloor(map, isPersonal, isStory);
      drawWalls(map, time, isPersonal, isStory);

      const queue = [];
      for (const prop of map.props || []) queue.push({ sortY: prop.anchorY, kind: "prop", data: prop });
      if (map.bars) queue.push({ sortY: map.bars.y, kind: "bars", data: map.bars });
      for (const npc of npcs || []) queue.push({ sortY: npc.y, kind: "npc", data: npc });
      for (const rp of remotes || []) queue.push({ sortY: rp.y, kind: "remote", data: rp });
      queue.push({ sortY: player.y, kind: "player", data: player });
      queue.sort((a, b) => a.sortY - b.sortY);

      for (const item of queue) {
        if (item.kind === "prop") drawProp(item.data, time);
        else if (item.kind === "bars") drawPrisonBars(item.data);
        else if (item.kind === "npc") drawCharacter(item.data, time, false, false);
        else if (item.kind === "remote") drawCharacter(item.data, time, false, true);
        else drawCharacter(item.data, time, true, false);
      }

      drawOuterFrame(map, isPersonal, isStory);
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
      drawAtmosphere(map, time, isPersonal, isStory);

      if (!dialogueOpen && nearestInteract) {
        drawPixelTag(nearestInteract.promptX, nearestInteract.promptY + Math.round(Math.sin(time * 6) * 2), `[E] ${nearestInteract.label}`, "#ffe99e");
      }
      ctx.restore();
    }

    return { render };
  }

  window.BW.Renderer = { create: createRenderer };
})();