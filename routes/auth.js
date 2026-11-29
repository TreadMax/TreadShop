const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db");
const { issueSession, clearSession, requireAuth } = require("../auth");

const router = express.Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

function validateRegistration({ name, email, password }) {
  const errors = [];

  if (typeof name !== "string" || name.trim().length < 2) {
    errors.push("Name must be at least 2 characters.");
  }
  if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
    errors.push("Enter a valid email address.");
  }
  if (typeof password !== "string" || password.length < 8) {
    errors.push("Password must be at least 8 characters.");
  } else if (Buffer.byteLength(password, "utf8") > 72) {
    errors.push("Password is too long (72 bytes maximum).");
  }

  return errors;
}

router.post("/register", async (req, res) => {
  const body = req.body || {};
  const errors = validateRegistration(body);

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const name = body.name.trim();
  const email = body.email.trim().toLowerCase();

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    return res
      .status(409)
      .json({ errors: ["An account with this email already exists."] });
  }

  const passwordHash = await bcrypt.hash(body.password, 10);

  let result;
  try {
    result = db
      .prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
      .run(name, email, passwordHash);
  } catch (error) {
    if (String(error.message).includes("UNIQUE")) {
      return res
        .status(409)
        .json({ errors: ["An account with this email already exists."] });
    }
    throw error;
  }

  const user = { id: Number(result.lastInsertRowid), name, email, role: "buyer" };
  issueSession(res, user);
  res.status(201).json({ user });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ errors: ["Email and password are required."] });
  }

  const user = db
    .prepare(
      "SELECT id, name, email, role, password_hash FROM users WHERE email = ?"
    )
    .get(email.trim().toLowerCase());

  const passwordOk = await bcrypt.compare(
    password,
    user ? user.password_hash : DUMMY_HASH
  );

  if (!user || !passwordOk) {
    return res.status(401).json({ errors: ["Incorrect email or password."] });
  }

  issueSession(res, user);
  res.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

router.post("/logout", (req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;