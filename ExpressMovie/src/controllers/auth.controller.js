import bcrypt from "bcrypt";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";

const SALT_ROUNDS = 12;

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
const JWT_ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES || "1h";
const REFRESH_COOKIE_NAME = "refreshToken";
const REFRESH_HOURS = Math.max(1, parseInt(process.env.JWT_REFRESH_EXPIRES_HOURS || "2", 10));
const REFRESH_MS = REFRESH_HOURS * 60 * 60 * 1000;

function accessTokenPayload(userId, role) {
  return { sub: userId, role };
}

function signAccessToken(userId, role) {
  return jwt.sign(accessTokenPayload(userId, role), JWT_ACCESS_SECRET, {
    expiresIn: JWT_ACCESS_EXPIRES,
  });
}

function refreshCookieOptions(maxAgeMs) {
  const secure = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeMs,
  };
}

function setRefreshCookie(res, rawToken, maxAgeMs) {
  res.cookie(REFRESH_COOKIE_NAME, rawToken, refreshCookieOptions(maxAgeMs));
}

function clearRefreshCookie(res) {
  const secure = process.env.NODE_ENV === "production";
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
  });
}

async function purgeExpiredRefreshTokens() {
  await pool.query(`DELETE FROM refresh_tokens WHERE expires_at < NOW()`);
}

// on remplace le refresh a chaque login pour pas en avoir 50
async function replaceRefreshTokenForUser(userId) {
  await purgeExpiredRefreshTokens();
  await pool.query(`DELETE FROM refresh_tokens WHERE user_id = $1`, [userId]);

  const raw = crypto.randomBytes(48).toString("hex");
  const expiresAt = new Date(Date.now() + REFRESH_MS);
  await pool.query(
    `INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)`,
    [userId, raw, expiresAt]
  );
  return { raw, maxAgeMs: REFRESH_MS };
}

const USER_PUBLIC_FIELDS = `id, email, username, role, accent_hex, created_at`;

async function loadUserSafe(userId) {
  const result = await pool.query(
    `SELECT ${USER_PUBLIC_FIELDS} FROM users WHERE id = $1`,
    [userId]
  );
  return result.rows[0] || null;
}

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { email, username, password } = req.body;

    if (!email || !username || !password) {
      return res.status(400).json({ error: "email, username and password are required" });
    }

    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rows.length) {
      return res.status(409).json({ error: "Email already in use" });
    }

    const hash = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await pool.query(
      `INSERT INTO users (email, username, password)
       VALUES ($1, $2, $3)
       RETURNING id, email, username, role, accent_hex, created_at`,
      [email, username, hash]
    );

    const user = result.rows[0];
    const token = signAccessToken(user.id, user.role);
    const { raw, maxAgeMs } = await replaceRefreshTokenForUser(user.id);
    setRefreshCookie(res, raw, maxAgeMs);

    res.status(201).json({ user, token });
  } catch (err) {
    next(err);
  }
}

// login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }

    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = signAccessToken(user.id, user.role);
    const { raw, maxAgeMs } = await replaceRefreshTokenForUser(user.id);
    setRefreshCookie(res, raw, maxAgeMs);

    const { password: _pwd, ...safeUser } = user;
    res.json({ user: safeUser, token });
  } catch (err) {
    next(err);
  }
}

// nouveau access avec le cookie refresh
export async function refresh(req, res, next) {
  try {
    const raw = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!raw) {
      return res.status(401).json({ error: "No refresh token" });
    }

    await purgeExpiredRefreshTokens();

    const found = await pool.query(
      `SELECT user_id FROM refresh_tokens WHERE token = $1 AND expires_at > NOW()`,
      [raw]
    );

    if (!found.rows.length) {
      clearRefreshCookie(res);
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    const userId = found.rows[0].user_id;
    const user = await loadUserSafe(userId);
    if (!user) {
      await pool.query(`DELETE FROM refresh_tokens WHERE token = $1`, [raw]);
      clearRefreshCookie(res);
      return res.status(401).json({ error: "User not found" });
    }

    const token = signAccessToken(user.id, user.role);
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// logout + clear cookie
export async function logout(req, res, next) {
  try {
    const raw = req.cookies?.[REFRESH_COOKIE_NAME];
    if (raw) {
      await pool.query(`DELETE FROM refresh_tokens WHERE token = $1`, [raw]);
    }
    clearRefreshCookie(res);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

// user courant
export async function me(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT ${USER_PUBLIC_FIELDS} FROM users WHERE id = $1`,
      [req.user.sub]
    );

    if (!result.rows.length) return res.sendStatus(404);
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

// liste users (admin)
export async function getAllUsers(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT id, email, username, role, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}
