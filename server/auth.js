const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("./database");
const router = express.Router();

function makeToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body || {};
    if (!username || !email || !password || password.length < 8) {
      return res.status(400).json({ error: "Укажи ник, email и пароль минимум из 8 символов." });
    }
    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      "INSERT INTO users (username,email,password_hash) VALUES ($1,$2,$3) RETURNING id,username,email",
      [username.trim(), email.trim().toLowerCase(), hash]
    );
    const user = result.rows[0];
    res.status(201).json({ token: makeToken(user), user });
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ error: "Такой ник или email уже занят." });
    res.status(500).json({ error: "Не удалось создать аккаунт." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const result = await pool.query("SELECT * FROM users WHERE email=$1", [(email || "").trim().toLowerCase()]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password || "", user.password_hash))) {
      return res.status(401).json({ error: "Неверный email или пароль." });
    }
    res.json({ token: makeToken(user), user: { id: user.id, username: user.username, email: user.email } });
  } catch {
    res.status(500).json({ error: "Ошибка входа." });
  }
});
module.exports = router;