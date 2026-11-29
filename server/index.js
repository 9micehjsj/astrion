require("dotenv").config();
const express = require("express");
const http = require("http");
const helmet = require("helmet");
const cors = require("cors");
const path = require("path");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
const { pool, initDb } = require("./database");
const authRoutes = require("./auth");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true, credentials: true } });

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "..", "public")));
app.use("/api/auth", authRoutes);

app.get("/api/health", (_req, res) => res.json({ ok: true, app: "ASTRION" }));
app.get("/api/me", async (req, res) => {
  try {
    const token = (req.headers.authorization || "").replace(/^Bearer /, "");
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const result = await pool.query("SELECT id,username,email,avatar,status FROM users WHERE id=$1", [payload.id]);
    if (!result.rows[0]) return res.status(404).json({ error: "Пользователь не найден." });
    res.json({ user: result.rows[0] });
  } catch {
    res.status(401).json({ error: "Требуется авторизация." });
  }
});

io.use((socket, next) => {
  try {
    socket.user = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
    next();
  } catch { next(new Error("Требуется авторизация")); }
});

io.on("connection", socket => {
  socket.on("join-orbit", orbitId => socket.join("orbit:" + orbitId));
  socket.on("send-message", async ({ orbitId, content } = {}) => {
    if (!orbitId || !content?.trim()) return;
    try {
      const result = await pool.query(
        "INSERT INTO messages (orbit_id,user_id,content) SELECT $1,$2,$3 WHERE EXISTS (SELECT 1 FROM orbits WHERE id=$1) RETURNING id,orbit_id,user_id,content,created_at",
        [orbitId, socket.user.id, content.trim().slice(0, 4000)]
      );
      if (!result.rows[0]) return;
      const name = await pool.query("SELECT username FROM users WHERE id=$1", [socket.user.id]);
      io.to("orbit:" + orbitId).emit("new-message", { ...result.rows[0], username: name.rows[0]?.username || "User" });
    } catch { socket.emit("chat-error", "Не удалось отправить сообщение."); }
  });
});

const port = process.env.PORT || 3000;
initDb().then(() => server.listen(port, () => console.log("ASTRION running on " + port)))
  .catch(error => { console.error("Database initialization failed:", error.message); process.exit(1); });