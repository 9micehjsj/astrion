(function () {
  "use strict";

  window.BW = window.BW || {};

  // Клиент WebSocket для реального мультиплеера (Node.js server в папке /server)
  // Если сервер не запущен, честно работает в локальном режиме без фейковых ботов
  function createNetworkClient(url) {
    let ws = null;
    let connected = false;
    let selfId = null;
    const remotes = new Map();
    const chatListeners = [];
    const countListeners = [];
    let lastSend = 0;

    function emitChat(msg) {
      for (const fn of chatListeners) fn(msg);
    }

    function emitCount() {
      const count = 1 + remotes.size;
      for (const fn of countListeners) fn(count);
    }

    function connect() {
      if (typeof WebSocket === "undefined") return;
      try {
        ws = new WebSocket(url);
      } catch (_err) {
        connected = false;
        return;
      }

      ws.addEventListener("open", () => {
        connected = true;
        emitCount();
        emitChat({ system: true, text: "Подключено к серверу лобби!" });
      });

      ws.addEventListener("message", (event) => {
        let msg;
        try { msg = JSON.parse(event.data); } catch (_e) { return; }

        if (msg.type === "welcome") {
          selfId = msg.id;
          remotes.clear();
          for (const p of msg.players || []) {
            if (p.id !== selfId) remotes.set(p.id, p);
          }
          emitCount();
        } else if (msg.type === "player_update") {
          if (msg.player && msg.player.id !== selfId) {
            const prev = remotes.get(msg.player.id) || {};
            remotes.set(msg.player.id, { ...prev, ...msg.player });
            emitCount();
          }
        } else if (msg.type === "player_left") {
          remotes.delete(msg.id);
          emitCount();
        } else if (msg.type === "chat") {
          const p = remotes.get(msg.id);
          if (p) {
            p.chatText = msg.text;
            p.chatTimer = 5;
          }
          emitChat(msg);
        }
      });

      ws.addEventListener("close", () => {
        connected = false;
        remotes.clear();
        emitCount();
      });

      ws.addEventListener("error", () => {
        connected = false;
      });
    }

    function sendState(state) {
      if (!connected || !ws || ws.readyState !== 1) return;
      const now = performance.now();
      if (now - lastSend < 65) return;
      lastSend = now;
      ws.send(JSON.stringify({ type: "state", ...state }));
    }

    function sendChat(text) {
      const clean = String(text || "").trim().slice(0, 100);
      if (!clean) return;
      if (connected && ws && ws.readyState === 1) {
        ws.send(JSON.stringify({ type: "chat", text: clean }));
      } else {
        emitChat({ local: true, name: "Вы", text: clean });
      }
    }

    function tickTimers(dt) {
      for (const p of remotes.values()) {
        if (p.chatTimer > 0) {
          p.chatTimer = Math.max(0, p.chatTimer - dt);
          if (p.chatTimer === 0) p.chatText = "";
        }
      }
    }

    return {
      connect,
      tickTimers,
      isConnected: () => connected,
      getRemotePlayers: (room) => Array.from(remotes.values()).filter((p) => !room || p.room === room),
      getStatusText: () =>
        connected
          ? `Лобби: ${1 + remotes.size} / 12 · онлайн`
          : "Лобби: 1 / 12 · локально (сервер выкл)",
      sendState,
      sendChat,
      onChat: (fn) => chatListeners.push(fn),
      onPlayerCount: (fn) => countListeners.push(fn),
    };
  }

  window.BW.Network = { create: createNetworkClient };
})();