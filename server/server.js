"use strict";

const { WebSocketServer } = require("ws");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 3001;
const MAX_PLAYERS = 12;
const wss = new WebSocketServer({ port: PORT });
const players = new Map();

function broadcast(data, exceptId) {
  const payload = JSON.stringify(data);
  for (const [id, entry] of players.entries()) {
    if (id === exceptId) continue;
    if (entry.ws.readyState === 1) entry.ws.send(payload);
  }
}

wss.on("connection", (ws) => {
  if (players.size >= MAX_PLAYERS) {
    ws.send(JSON.stringify({ type: "chat", system: true, text: "Лобби заполнено (12/12)." }));
    ws.close();
    return;
  }

  const id = crypto.randomUUID().slice(0, 8);
  const state = {
    id,
    name: `Игрок-${id.slice(0, 3)}`,
    charId: "jotaro",
    room: "lobby",
    x: 384,
    y: 396,
    facing: "up",
    moving: false,
  };
  players.set(id, { ws, state });

  ws.send(
    JSON.stringify({
      type: "welcome",
      id,
      players: Array.from(players.values()).map((p) => p.state),
    })
  );
  broadcast({ type: "chat", system: true, text: `${state.name} вошёл в Зал Заката.` }, id);

  ws.on("message", (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch (_e) { return; }

    if (msg.type === "state") {
      state.name = String(msg.name || state.name).slice(0, 20);
      state.charId = String(msg.charId || "jotaro").slice(0, 16);
      state.room = String(msg.room || "lobby").slice(0, 32);
      state.x = Number.isFinite(msg.x) ? Math.max(0, Math.min(800, msg.x)) : state.x;
      state.y = Number.isFinite(msg.y) ? Math.max(0, Math.min(600, msg.y)) : state.y;
      state.facing = ["up", "down", "left", "right"].includes(msg.facing) ? msg.facing : "down";
      state.moving = Boolean(msg.moving);
      broadcast({ type: "player_update", player: state }, id);
    } else if (msg.type === "chat") {
      const text = String(msg.text || "").trim().slice(0, 100);
      if (text) broadcast({ type: "chat", id, name: state.name, text });
    }
  });

  ws.on("close", () => {
    players.delete(id);
    broadcast({ type: "player_left", id });
    broadcast({ type: "chat", system: true, text: `${state.name} вышел из лобби.` });
  });
});

console.log(`BIZARRE WORLD server listening on ws://localhost:${PORT} (max ${MAX_PLAYERS} players)`);
