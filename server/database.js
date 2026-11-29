const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      username VARCHAR(32) UNIQUE NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      avatar TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'online',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS planets (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(60) NOT NULL,
      owner_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
      invite_code VARCHAR(24) UNIQUE NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS planet_members (
      planet_id BIGINT REFERENCES planets(id) ON DELETE CASCADE,
      user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
      joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (planet_id, user_id)
    );
    CREATE TABLE IF NOT EXISTS orbits (
      id BIGSERIAL PRIMARY KEY,
      planet_id BIGINT REFERENCES planets(id) ON DELETE CASCADE,
      name VARCHAR(60) NOT NULL,
      type VARCHAR(12) NOT NULL DEFAULT 'text'
    );
    CREATE TABLE IF NOT EXISTS messages (
      id BIGSERIAL PRIMARY KEY,
      orbit_id BIGINT REFERENCES orbits(id) ON DELETE CASCADE,
      user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}
module.exports = { pool, initDb };