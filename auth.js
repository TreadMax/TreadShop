const jwt = require("jsonwebtoken");
const db = require("./db");

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not set. Create a .env file first.");
}

const JWT_SECRET = process.env.JWT_SECRET;
const COOKIE_NAME = "token";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: isProduction,
};

function issueSession(res, user) {
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "7d",
  });

  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SEVEN_DAYS_MS });
}

function clearSession(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

function requireAuth(req, res, next) {
  const token = req.cookies[COOKIE_NAME];

  if (!token) {
    return res.status(401).json({ error: "Not logged in" });
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired session" });
  }

  const user = db
    .prepare("SELECT id, name, email, role FROM users WHERE id = ?")
    .get(payload.userId);

  if (!user) {
    return res.status(401).json({ error: "Account no longer exists" });
  }

  req.user = user;
  next();
}

function requireRole(...roles) {
  return function (req, res, next) {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "You do not have permission" });
    }
    next();
  };
}

module.exports = { issueSession, clearSession, requireAuth, requireRole };